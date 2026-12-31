import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("@/lib/prisma", () => ({ prisma: {} }));
vi.mock("@/repositories/order.repository", () => ({
  orderRepository: {
    findById: vi.fn(),
    transitionStatus: vi.fn(),
    registerRefund: vi.fn(),
    setReviewNote: vi.fn(),
  },
}));
vi.mock("@/repositories/cart.repository", () => ({
  cartRepository: { clearCart: vi.fn() },
}));
vi.mock("@/services/email.service", () => ({
  emailService: { sendOrderConfirmation: vi.fn() },
}));

import { cartRepository } from "@/repositories/cart.repository";
import { orderRepository } from "@/repositories/order.repository";
import { emailService } from "@/services/email.service";
import { orderService } from "@/services/order.service";

const order = (overrides = {}) =>
  ({
    id: "orden-1",
    status: "PENDING",
    totalAmount: "1500.50",
    paymentId: "pago-1",
    user: { clerkId: "clerk-1", email: "a@example.com", name: "Ana" },
    items: [
      {
        productName: "Mouse",
        variantName: "Negro",
        product: { name: "Mouse nuevo" },
        quantity: 1,
        unitPrice: "1500.50",
      },
    ],
    ...overrides,
  }) as never;
const payment = { paymentId: "pago-1", amount: 1500.5, currency: "ARS" };

beforeEach(() => {
  vi.resetAllMocks();
  vi.spyOn(console, "info").mockImplementation(() => {});
  vi.spyOn(console, "error").mockImplementation(() => {});
  vi.mocked(orderRepository.transitionStatus).mockResolvedValue({
    changed: true,
    oversold: [],
  });
});

describe("confirmPayment", () => {
  it("confirma, descuenta stock, vacía el carrito y manda el email", async () => {
    vi.mocked(orderRepository.findById).mockResolvedValue(order());
    expect(await orderService.confirmPayment("orden-1", payment)).toBe(
      "confirmed",
    );
    expect(orderRepository.transitionStatus).toHaveBeenCalledWith(
      "orden-1",
      "PENDING",
      "PAID",
      { paymentId: "pago-1", stock: "decrement" },
    );
    expect(cartRepository.clearCart).toHaveBeenCalledWith("clerk-1");
    expect(emailService.sendOrderConfirmation).toHaveBeenCalledWith(
      expect.objectContaining({
        total: 1500.5,
        items: [{ name: "Mouse (Negro)", quantity: 1, unitPrice: 1500.5 }],
      }),
    );
  });

  it("no hace nada si la orden ya no está pendiente", async () => {
    vi.mocked(orderRepository.findById).mockResolvedValue(
      order({ status: "PAID" }),
    );
    expect(await orderService.confirmPayment("orden-1", payment)).toBe(
      "already_processed",
    );
    expect(orderRepository.transitionStatus).not.toHaveBeenCalled();
    expect(emailService.sendOrderConfirmation).not.toHaveBeenCalled();
  });

  it("si otro webhook ganó la carrera no repite carrito ni email", async () => {
    vi.mocked(orderRepository.findById).mockResolvedValue(order());
    vi.mocked(orderRepository.transitionStatus).mockResolvedValue({
      changed: false,
      oversold: [],
    });
    expect(await orderService.confirmPayment("orden-1", payment)).toBe(
      "already_processed",
    );
    expect(cartRepository.clearCart).not.toHaveBeenCalled();
    expect(emailService.sendOrderConfirmation).not.toHaveBeenCalled();
  });

  it.each([
    ["monto", { ...payment, amount: 1500.49 }],
    ["moneda", { ...payment, currency: "USD" }],
  ])("rechaza otro %s", async (_, wrong) => {
    vi.mocked(orderRepository.findById).mockResolvedValue(order());
    expect(await orderService.confirmPayment("orden-1", wrong)).toBe(
      "amount_mismatch",
    );
    expect(orderRepository.transitionStatus).not.toHaveBeenCalled();
  });

  it("deja un aviso si hubo sobreventa", async () => {
    vi.mocked(orderRepository.findById).mockResolvedValue(order());
    vi.mocked(orderRepository.transitionStatus).mockResolvedValue({
      changed: true,
      oversold: ["Mouse"],
    });
    await orderService.confirmPayment("orden-1", payment);
    expect(orderRepository.setReviewNote).toHaveBeenCalledWith(
      "orden-1",
      expect.stringContaining("Mouse"),
    );
  });
});

describe("devoluciones", () => {
  it("total: cancela una orden pagada y repone el stock", async () => {
    vi.mocked(orderRepository.findById).mockResolvedValue(
      order({ status: "PAID" }),
    );
    expect(await orderService.cancelRefundedPayment("orden-1", "pago-1")).toBe(
      true,
    );
    expect(orderRepository.transitionStatus).toHaveBeenCalledWith(
      "orden-1",
      "PAID",
      "CANCELLED",
      { stock: "increment" },
    );
  });

  it("de una orden enviada: no la cambia y avisa al admin", async () => {
    vi.mocked(orderRepository.findById).mockResolvedValue(
      order({ status: "SHIPPED" }),
    );
    expect(await orderService.cancelRefundedPayment("orden-1", "pago-1")).toBe(
      false,
    );
    expect(orderRepository.transitionStatus).not.toHaveBeenCalled();
    expect(orderRepository.registerRefund).toHaveBeenCalledOnce();
  });

  it("ignora un pago que no es el de la orden", async () => {
    vi.mocked(orderRepository.findById).mockResolvedValue(
      order({ status: "PAID" }),
    );
    await orderService.cancelRefundedPayment("orden-1", "otro");
    await orderService.registerPartialRefund("orden-1", "otro", 100);
    expect(orderRepository.transitionStatus).not.toHaveBeenCalled();
    expect(orderRepository.registerRefund).not.toHaveBeenCalled();
  });
});

describe("updateOrderStatus", () => {
  it.each([
    ["PENDING", "SHIPPED"],
    ["SHIPPED", "CANCELLED"],
    ["CANCELLED", "PAID"],
  ] as const)("rechaza %s → %s", async (from, to) => {
    vi.mocked(orderRepository.findById).mockResolvedValue(
      order({ status: from }),
    );
    await expect(orderService.updateOrderStatus("orden-1", to)).rejects.toThrow(
      "No se puede cambiar",
    );
  });

  it("cancelar una pendiente no toca el stock", async () => {
    vi.mocked(orderRepository.findById).mockResolvedValue(order());
    await orderService.updateOrderStatus("orden-1", "CANCELLED");
    expect(orderRepository.transitionStatus).toHaveBeenCalledWith(
      "orden-1",
      "PENDING",
      "CANCELLED",
      { stock: undefined },
    );
  });
});
