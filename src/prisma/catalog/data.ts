export interface CatalogProduct {
  name: string;
  /** Precio de referencia en ARS: revisar antes de vender. */
  price: number;
  specs: string;
  socket?: string;
  memoryType?: string;
}

export interface CatalogCategory {
  name: string;
  slug: string;
  /** Nombre del ícono de lucide-react para la imagen generada. */
  icon: string;
  products: CatalogProduct[];
}

const p = (
  name: string,
  price: number,
  specs: string,
  socket?: string,
  memoryType?: string,
): CatalogProduct => ({ name, price, specs, socket, memoryType });

export const CATALOG: CatalogCategory[] = [
  {
    name: "Notebooks y Mini PCs",
    slug: "notebooks-y-mini-pcs",
    icon: "Laptop",
    products: [
      p(
        "Notebook ASUS Vivobook 15",
        1360000,
        'Pantalla 15,6" Full HD, 8 GB de RAM y SSD de 512 GB.',
      ),
      p(
        "Notebook Gamer ASUS TUF Gaming A16",
        3140000,
        'Pantalla 16" de 165 Hz, 16 GB DDR5 y SSD.',
      ),
      p(
        "Notebook Lenovo IdeaPad Slim 3",
        1180000,
        'Pantalla 15,6" Full HD, 8 GB de RAM y SSD de 512 GB.',
      ),
      p(
        "Notebook Gamer HP Victus 15",
        2250000,
        'Pantalla 15,6" de 144 Hz, 16 GB de RAM y placa de video dedicada.',
      ),
      p(
        "Mini PC ASUS NUC 14 Essential",
        690000,
        "Equipo compacto con Wi-Fi y salida para dos monitores.",
      ),
    ],
  },
  {
    name: "Monitores, Televisores y Soportes",
    slug: "monitores-televisores-y-soportes",
    icon: "Monitor",
    products: [
      p(
        'Monitor Gamer Samsung Odyssey G5 27"',
        620000,
        'Panel curvo de 27", resolución QHD.',
      ),
      p(
        'Monitor LG UltraGear 24"',
        390000,
        'Panel IPS de 24" Full HD, alta tasa de refresco.',
      ),
      p(
        'Monitor Philips 22" Full HD',
        215000,
        'Panel de 22" para oficina y estudio, HDMI y VGA.',
      ),
      p(
        'Smart TV Samsung 50" Crystal UHD',
        780000,
        'Televisor de 50" 4K con aplicaciones integradas.',
      ),
      p(
        "Soporte de Escritorio para Monitor",
        62000,
        "Brazo articulado con montaje VESA 75/100.",
      ),
    ],
  },
  {
    name: "Combos",
    slug: "combos",
    icon: "Layers",
    products: [
      p(
        "Combo Actualización Ryzen 5 5600 + B550 + 16GB",
        520000,
        "Procesador, motherboard y memoria DDR4 para actualizar tu PC.",
      ),
      p(
        "Combo Actualización Ryzen 7 9700X + B850 + 32GB",
        1290000,
        "Procesador, motherboard y memoria DDR5 para plataforma AM5.",
      ),
      p(
        "Combo Actualización Core i5-14400 + B760 + 16GB",
        760000,
        "Procesador, motherboard y memoria para plataforma LGA1700.",
      ),
      p(
        "Combo Gamer Teclado + Mouse + Auriculares",
        98000,
        "Kit de periféricos con iluminación RGB.",
      ),
      p(
        "Combo Oficina Teclado + Mouse Inalámbricos",
        45000,
        "Conexión de 2,4 GHz con un único receptor USB.",
      ),
    ],
  },
  {
    name: "PC de Escritorio",
    slug: "pc-de-escritorio",
    icon: "PcCase",
    products: [
      p(
        "PC Oficina Ryzen 5 5600G 16GB",
        720000,
        "Gráficos integrados, 16 GB de RAM y SSD de 500 GB.",
      ),
      p(
        "PC Gamer Ryzen 5 5600 + RTX 5060",
        1650000,
        "Para jugar en Full HD. 16 GB de RAM y SSD de 1 TB.",
      ),
      p(
        "PC Gamer Ryzen 7 9800X3D + RTX 5070 Ti",
        4350000,
        "Para jugar en QHD y 4K. 32 GB DDR5 y SSD de 2 TB.",
      ),
      p(
        "PC Gamer Core i5-14400F + RTX 5060 Ti",
        2100000,
        "Para Full HD y QHD. 16 GB de RAM y SSD de 1 TB.",
      ),
      p(
        "PC Workstation Ryzen 9 9950X 64GB",
        4900000,
        "Edición y render. 64 GB DDR5 y SSD de 2 TB.",
      ),
    ],
  },
  {
    name: "Procesadores",
    slug: "procesadores",
    icon: "Cpu",
    products: [
      p(
        "Procesador AMD Ryzen 5 5600",
        215000,
        "6 núcleos y 12 hilos.",
        "AM4",
        "DDR4",
      ),
      p(
        "Procesador AMD Ryzen 7 9700X",
        580000,
        "8 núcleos y 16 hilos, arquitectura Zen 5.",
        "AM5",
        "DDR5",
      ),
      p(
        "Procesador AMD Ryzen 7 9800X3D",
        860000,
        "8 núcleos y 16 hilos con 3D V-Cache, pensado para juegos.",
        "AM5",
        "DDR5",
      ),
      p(
        "Procesador Intel Core i5-14400F",
        290000,
        "10 núcleos y 16 hilos. Necesita placa de video.",
        "LGA1700",
      ),
      p(
        "Procesador Intel Core Ultra 7 265K",
        690000,
        "20 núcleos, multiplicador desbloqueado.",
        "LGA1851",
        "DDR5",
      ),
    ],
  },
  {
    name: "Mothers",
    slug: "mothers",
    icon: "CircuitBoard",
    products: [
      p(
        "Mother MSI B550M PRO-VDH WiFi",
        185000,
        "Micro ATX, chipset B550 y Wi-Fi.",
        "AM4",
        "DDR4",
      ),
      p(
        "Mother Gigabyte B850M Gaming WiFi",
        290000,
        "Micro ATX, chipset B850 y Wi-Fi.",
        "AM5",
        "DDR5",
      ),
      p(
        "Mother ASUS TUF Gaming X870-Plus WiFi",
        540000,
        "ATX, chipset X870 y Wi-Fi 7.",
        "AM5",
        "DDR5",
      ),
      p(
        "Mother ASUS Prime B760M-A D4",
        210000,
        "Micro ATX, chipset B760, memoria DDR4.",
        "LGA1700",
        "DDR4",
      ),
      p(
        "Mother MSI PRO Z890-P WiFi",
        480000,
        "ATX, chipset Z890 y Wi-Fi.",
        "LGA1851",
        "DDR5",
      ),
    ],
  },
  {
    name: "Placas de Video",
    slug: "placas-de-video",
    icon: "Gpu",
    products: [
      p(
        "Placa de Video GeForce RTX 5060 8GB",
        640000,
        "8 GB GDDR7, DLSS 4. Ideal para Full HD.",
      ),
      p(
        "Placa de Video GeForce RTX 5060 Ti 16GB",
        890000,
        "16 GB GDDR7, DLSS 4. Full HD y QHD.",
      ),
      p(
        "Placa de Video GeForce RTX 5070 12GB",
        1190000,
        "12 GB GDDR7, DLSS 4. Ideal para QHD.",
      ),
      p(
        "Placa de Video Radeon RX 9060 XT 16GB",
        790000,
        "16 GB GDDR6, FSR 4. Full HD y QHD.",
      ),
      p(
        "Placa de Video Radeon RX 9070 XT 16GB",
        1390000,
        "16 GB GDDR6, FSR 4. QHD y 4K.",
      ),
    ],
  },
  {
    name: "Memorias RAM",
    slug: "memorias-ram",
    icon: "MemoryStick",
    products: [
      p(
        "Memoria RAM Kingston Fury Beast 8GB DDR4 3200",
        48000,
        "Un módulo de 8 GB a 3200 MT/s.",
        undefined,
        "DDR4",
      ),
      p(
        "Memoria RAM Corsair Vengeance LPX 16GB DDR4 3200",
        92000,
        "Kit de 2 × 8 GB a 3200 MT/s.",
        undefined,
        "DDR4",
      ),
      p(
        "Memoria RAM Kingston Fury Beast 16GB DDR5 5600",
        135000,
        "Un módulo de 16 GB a 5600 MT/s.",
        undefined,
        "DDR5",
      ),
      p(
        "Memoria RAM Corsair Vengeance 32GB DDR5 6000",
        260000,
        "Kit de 2 × 16 GB a 6000 MT/s.",
        undefined,
        "DDR5",
      ),
      p(
        "Memoria RAM G.Skill Trident Z5 64GB DDR5 6000",
        520000,
        "Kit de 2 × 32 GB a 6000 MT/s.",
        undefined,
        "DDR5",
      ),
    ],
  },
  {
    name: "Almacenamiento",
    slug: "almacenamiento",
    icon: "HardDrive",
    products: [
      p("SSD Kingston NV3 1TB NVMe", 115000, "M.2 NVMe PCIe 4.0 de 1 TB."),
      p(
        "SSD Samsung 990 PRO 2TB NVMe",
        340000,
        "M.2 NVMe PCIe 4.0 de 2 TB, alto rendimiento.",
      ),
      p("SSD Kingston A400 480GB SATA", 58000, '2,5" SATA III de 480 GB.'),
      p("SSD WD Black SN850X 1TB NVMe", 195000, "M.2 NVMe PCIe 4.0 de 1 TB."),
      p("Disco Rígido Seagate BarraCuda 2TB", 125000, '3,5" SATA III de 2 TB.'),
    ],
  },
  {
    name: "Refrigeración",
    slug: "refrigeracion",
    icon: "Fan",
    products: [
      p(
        "Cooler CPU Cooler Master Hyper 212",
        72000,
        "Torre con cuatro heatpipes y ventilador de 120 mm.",
      ),
      p(
        "Cooler CPU Thermalright Peerless Assassin 120",
        98000,
        "Doble torre con dos ventiladores de 120 mm.",
      ),
      p(
        "Water Cooler Corsair Nautilus 240",
        210000,
        "Refrigeración líquida con radiador de 240 mm.",
      ),
      p(
        "Water Cooler Arctic Liquid Freezer III 360",
        295000,
        "Refrigeración líquida con radiador de 360 mm.",
      ),
      p(
        "Pasta Térmica Arctic MX-6 4g",
        16000,
        "Jeringa de 4 gramos, no conduce electricidad.",
      ),
    ],
  },
  {
    name: "Gabinetes",
    slug: "gabinetes",
    icon: "PcCase",
    products: [
      p(
        "Gabinete Corsair 4000D Airflow",
        185000,
        "Media torre ATX con frente de malla.",
      ),
      p(
        "Gabinete NZXT H5 Flow",
        172000,
        "Media torre ATX compacta con buen flujo de aire.",
      ),
      p(
        "Gabinete Lian Li O11 Dynamic EVO",
        330000,
        "Doble panel de vidrio templado.",
      ),
      p(
        "Gabinete Cooler Master MasterBox Q300L",
        95000,
        "Compacto para mothers Micro ATX.",
      ),
      p(
        "Gabinete DeepCool CC560",
        110000,
        "Media torre ATX con cuatro ventiladores.",
      ),
    ],
  },
  {
    name: "Fuentes",
    slug: "fuentes",
    icon: "Plug",
    products: [
      p(
        "Fuente Corsair CX650 650W 80 Plus Bronze",
        118000,
        "650 W con certificación 80 Plus Bronze.",
      ),
      p(
        "Fuente Corsair RM850e 850W 80 Plus Gold",
        225000,
        "850 W, modular, certificación 80 Plus Gold.",
      ),
      p(
        "Fuente Cooler Master MWE 750W 80 Plus Gold",
        178000,
        "750 W con certificación 80 Plus Gold.",
      ),
      p(
        "Fuente Gigabyte P550B 550W 80 Plus Bronze",
        82000,
        "550 W con certificación 80 Plus Bronze.",
      ),
      p(
        "Fuente Seasonic Focus GX 1000W 80 Plus Gold",
        345000,
        "1000 W, modular, certificación 80 Plus Gold.",
      ),
    ],
  },
  {
    name: "Periféricos",
    slug: "perifericos",
    icon: "Keyboard",
    products: [
      p(
        "Mouse Logitech G203 Lightsync",
        42000,
        "Mouse con cable, 8000 DPI e iluminación RGB.",
      ),
      p(
        "Teclado Mecánico HyperX Alloy Origins Core",
        128000,
        "Formato TKL, cuerpo de aluminio y RGB.",
      ),
      p(
        "Auriculares HyperX Cloud II",
        118000,
        "Con micrófono desmontable y sonido envolvente virtual.",
      ),
      p(
        "Webcam Logitech C920",
        105000,
        "Video Full HD 1080p con micrófono estéreo.",
      ),
      p("Mouse Pad Logitech G640", 38000, "Superficie de tela, tamaño grande."),
    ],
  },
  {
    name: "Sillas Gamers",
    slug: "sillas-gamers",
    icon: "Armchair",
    products: [
      p(
        "Silla Gamer Cougar Armor One",
        390000,
        "Respaldo reclinable y almohadones cervical y lumbar.",
      ),
      p(
        "Silla Gamer Corsair TC100 Relaxed",
        420000,
        "Asiento ancho, tapizado en tela.",
      ),
      p(
        "Silla Gamer Cooler Master Caliber R3",
        450000,
        "Reclinable, con soporte lumbar.",
      ),
      p(
        "Silla Ergonómica de Malla con Apoyacabezas",
        290000,
        "Respaldo de malla y soporte lumbar regulable.",
      ),
      p(
        "Silla de Oficina Básica Regulable",
        115000,
        "Altura regulable y base con ruedas.",
      ),
    ],
  },
  {
    name: "Robots",
    slug: "robots",
    icon: "Bot",
    products: [
      p(
        "Robot Aspiradora Xiaomi Robot Vacuum E10",
        280000,
        "Aspira y trapea, control desde el celular.",
      ),
      p(
        "Robot Aspiradora Xiaomi Robot Vacuum S20",
        420000,
        "Navegación láser, aspira y trapea.",
      ),
      p(
        "Robot Aspiradora Roborock Q7",
        610000,
        "Navegación láser y mapeo por habitaciones.",
      ),
      p(
        "Robot Aspiradora iRobot Roomba 694",
        390000,
        "Programable, compatible con asistentes de voz.",
      ),
      p(
        "Robot Limpiavidrios con Control Remoto",
        240000,
        "Succión con cable de seguridad.",
      ),
    ],
  },
  {
    name: "Conectividad",
    slug: "conectividad",
    icon: "Router",
    products: [
      p(
        "Router TP-Link Archer C6 AC1200",
        62000,
        "Doble banda con puertos Gigabit.",
      ),
      p(
        "Router TP-Link Archer AX23 WiFi 6",
        98000,
        "Wi-Fi 6 AX1800 de doble banda.",
      ),
      p(
        "Sistema Mesh TP-Link Deco M4 (2 unidades)",
        165000,
        "Wi-Fi de doble banda para toda la casa.",
      ),
      p(
        "Adaptador USB WiFi TP-Link Archer T3U",
        32000,
        "Doble banda AC1300, USB 3.0.",
      ),
      p(
        "Switch TP-Link LS1008G 8 Puertos Gigabit",
        42000,
        "8 puertos Gigabit, sin configuración.",
      ),
    ],
  },
  {
    name: "Estabilizadores y UPS",
    slug: "estabilizadores-y-ups",
    icon: "BatteryCharging",
    products: [
      p(
        "UPS APC Back-UPS 700VA",
        195000,
        "Batería de respaldo con regulación de tensión.",
      ),
      p(
        "UPS APC Back-UPS 1200VA",
        340000,
        "Mayor autonomía para PC y monitor.",
      ),
      p("UPS Lyonn CTB-800V", 165000, "800 VA con regulación de tensión."),
      p(
        "Estabilizador de Tensión 1000VA",
        52000,
        "Protege equipos de variaciones de tensión.",
      ),
      p(
        "Zapatilla con Protección 6 Tomas",
        24000,
        "Seis tomas con protección contra sobrecargas.",
      ),
    ],
  },
  {
    name: "Consolas de Video Juego",
    slug: "consolas-de-video-juego",
    icon: "Gamepad2",
    products: [
      p(
        "Consola Sony PlayStation 5 Slim",
        1250000,
        "Con lectora de discos, 1 TB.",
      ),
      p(
        "Consola Microsoft Xbox Series S 512GB",
        780000,
        "Consola digital de 512 GB.",
      ),
      p("Consola Nintendo Switch 2", 1150000, "Consola portátil y de mesa."),
      p(
        "Joystick Sony DualSense",
        125000,
        "Control inalámbrico para PlayStation 5.",
      ),
      p("Joystick Inalámbrico Xbox", 118000, "Control para Xbox y PC."),
    ],
  },
  {
    name: "Cables y Adaptadores",
    slug: "cables-y-adaptadores",
    icon: "Cable",
    products: [
      p("Cable HDMI 2.1 de 2 Metros", 14000, "Compatible con 4K a 120 Hz."),
      p(
        "Cable DisplayPort 1.4 de 1,8 Metros",
        16000,
        "Para monitores de alta tasa de refresco.",
      ),
      p("Cable de Red Cat 6 de 5 Metros", 9500, "Patch cord con fichas RJ45."),
      p("Adaptador USB-C a HDMI", 19000, "Salida de video hasta 4K."),
      p("Hub USB-C 6 en 1", 46000, "HDMI, USB-A, lector de tarjetas y carga."),
    ],
  },
  {
    name: "Celulares y Smartwatch",
    slug: "celulares-y-smartwatch",
    icon: "Smartphone",
    products: [
      p(
        "Celular Samsung Galaxy A16 128GB",
        340000,
        'Pantalla de 6,7" y 128 GB.',
      ),
      p(
        "Celular Samsung Galaxy A56 256GB",
        720000,
        'Pantalla de 6,7", 5G y 256 GB.',
      ),
      p(
        "Celular Motorola Moto G85 256GB",
        490000,
        "Pantalla curva, 5G y 256 GB.",
      ),
      p(
        "Celular Xiaomi Redmi Note 14 256GB",
        430000,
        "Pantalla AMOLED y 256 GB.",
      ),
      p(
        "Smartwatch Amazfit Bip 6",
        145000,
        "GPS integrado y monitoreo de salud.",
      ),
    ],
  },
  {
    name: "Tablets",
    slug: "tablets",
    icon: "Tablet",
    products: [
      p(
        "Tablet Samsung Galaxy Tab A9 64GB",
        260000,
        'Pantalla de 8,7" y 64 GB.',
      ),
      p(
        "Tablet Samsung Galaxy Tab A9+ 128GB",
        390000,
        'Pantalla de 11" y 128 GB.',
      ),
      p("Tablet Lenovo Tab M11", 350000, 'Pantalla de 11", apta para lápiz.'),
      p("Tablet Xiaomi Redmi Pad SE", 320000, 'Pantalla de 11" de 90 Hz.'),
      p(
        'Tablet Apple iPad 11" (A16) 128GB',
        890000,
        'Pantalla de 11" y 128 GB.',
      ),
    ],
  },
  {
    name: "Impresoras e Insumos",
    slug: "impresoras-e-insumos",
    icon: "Printer",
    products: [
      p(
        "Impresora Multifunción Epson EcoTank L3250",
        390000,
        "Tanque de tinta, Wi-Fi, imprime, copia y escanea.",
      ),
      p(
        "Impresora Multifunción HP Smart Tank 580",
        360000,
        "Tanque de tinta y Wi-Fi.",
      ),
      p(
        "Impresora Láser Brother HL-1212W",
        270000,
        "Láser monocromática con Wi-Fi.",
      ),
      p(
        "Botella de Tinta Epson 544 Negro",
        18000,
        "65 ml, para impresoras EcoTank compatibles.",
      ),
      p("Resma de Papel A4 75g", 8500, "500 hojas."),
    ],
  },
];
