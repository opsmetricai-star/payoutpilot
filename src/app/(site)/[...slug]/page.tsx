import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { renderBlock } from "@/components/site/Blocks";
import { pages } from "@/content/pages";

type P = { params: Promise<{ slug: string[] }> };
export const dynamicParams = false;
export const generateStaticParams = () => Object.keys(pages).map(k => ({ slug: k.split("/") }));

export async function generateMetadata({ params }: P): Promise<Metadata> {
  const page = pages[(await params).slug.join("/")];
  return page ? { title: page.title, description: page.description } : {};
}

export default async function ContentPage({ params }: P) {
  const page = pages[(await params).slug.join("/")];
  if (!page) notFound();
  return <>{page.blocks.map(renderBlock)}</>;
}
