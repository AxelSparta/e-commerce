import Image from "next/image";
import { BentoGrid, BentoItem } from "@/components/BentoGrid";

export default async function Home() {
  return (
    <section className="container mx-auto px-4 py-10">
        <BentoGrid>
          <BentoItem
            title="CPUs"
            href="/category/cpus"
            span="row-span-2 md:col-span-2 md:row-span-2"
            className="bg-blue-500/10 hover:bg-blue-500/20"
          >
            <Image src="/assets/cpu.jpg" alt="CPUs" fill className="object-cover absolute inset-0 top-0 left-0 -z-10" />
             <div className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_top_right,var(--tw-gradient-stops))] from-blue-500/20 via-transparent to-transparent" />
          </BentoItem>
          <BentoItem
            title="GPUs"
            href="/category/gpus"
            span="md:col-span-2"
            className="bg-purple-500/10 hover:bg-purple-500/20"
          >
            <div className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_top_right,var(--tw-gradient-stops))] from-purple-500/20 via-transparent to-transparent" />
          </BentoItem>
          <BentoItem
            title="RAM"
            href="/category/ram"
            span="md:col-span-1"
            className="bg-emerald-500/10 hover:bg-emerald-500/20"
          >
             <div className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_top_right,var(--tw-gradient-stops))] from-emerald-500/20 via-transparent to-transparent" />
          </BentoItem>
          <BentoItem
            title="Almacenamiento"
            href="/category/storage"
            span="col-span-2 md:col-span-1"
            className="bg-amber-500/10 hover:bg-amber-500/20"
          >
             <div className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_top_right,var(--tw-gradient-stops))] from-amber-500/20 via-transparent to-transparent" />
          </BentoItem>
          <BentoItem
            title="Placas Base"
            href="/category/motherboards"
            span="sm:col-span-2 md:col-span-2"
            className="bg-rose-500/10 hover:bg-rose-500/20"
          >
             <div className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_top_right,var(--tw-gradient-stops))] from-rose-500/20 via-transparent to-transparent" />
          </BentoItem>
          <BentoItem
            title="Gabinetes"
            href="/category/cases"
            span="md:col-span-2"
            className="bg-cyan-500/10 hover:bg-cyan-500/20"
          >
             <div className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_top_right,var(--tw-gradient-stops))] from-cyan-500/20 via-transparent to-transparent" />
          </BentoItem>
        </BentoGrid>
    </section>
  );
}
