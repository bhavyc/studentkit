import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronRight } from "lucide-react";
import { ToolCard } from "@/components/ui/ToolCard";
import { ToolIcon } from "@/components/ui/ToolIcon";
import {
  CATEGORIES,
  getCategoryBySlug,
  getToolsByCategory,
} from "@/lib/tools-registry";
import { absoluteUrl } from "@/lib/site-config";

export function generateStaticParams() {
  return CATEGORIES.map((cat) => ({ slug: cat.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const category = getCategoryBySlug(slug);
  if (!category) {
    return { title: "Category Not Found" };
  }
  const tools = getToolsByCategory(category.slug);
  const fullDesc = `${category.description} Includes ${tools.length} free browser tools with zero login or uploads.`;
  const seoTitle = `${category.name} — Free Browser Tools`;

  return {
    title: seoTitle,
    description: fullDesc.slice(0, 160),
    alternates: { canonical: `/categories/${category.slug}/` },
    openGraph: {
      title: `${seoTitle} | StudentKit`,
      description: fullDesc.slice(0, 160),
      url: absoluteUrl(`/categories/${category.slug}/`),
      type: "website",
    },
    twitter: {
      card: "summary_large_image",
      title: `${seoTitle} | StudentKit`,
      description: fullDesc.slice(0, 160),
    },
  };
}

export default async function CategoryDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const category = getCategoryBySlug(slug);
  if (!category) {
    notFound();
  }

  const tools = getToolsByCategory(category.slug);

  const breadcrumbJsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: absoluteUrl("/") },
      { "@type": "ListItem", position: 2, name: "Categories", item: absoluteUrl("/categories/") },
      {
        "@type": "ListItem",
        position: 3,
        name: category.name,
        item: absoluteUrl(`/categories/${category.slug}/`),
      },
    ],
  };

  const collectionJsonLd = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: category.name,
    description: category.description,
    url: absoluteUrl(`/categories/${category.slug}/`),
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(collectionJsonLd) }}
      />
      <nav aria-label="Breadcrumb" className="mb-6 flex items-center gap-1.5 text-xs text-zinc-500 dark:text-zinc-400">
        <Link href="/" className="hover:text-zinc-900 dark:hover:text-zinc-100">
          Home
        </Link>
        <ChevronRight className="h-3.5 w-3.5" />
        <Link href="/categories" className="hover:text-zinc-900 dark:hover:text-zinc-100">
          Categories
        </Link>
        <ChevronRight className="h-3.5 w-3.5" />
        <span className="font-medium text-zinc-900 dark:text-zinc-100">
          {category.name}
        </span>
      </nav>

      <div className="mb-10 flex flex-col gap-4 rounded-2xl border-[1.5px] border-zinc-950 bg-white p-6 shadow-[4px_4px_0px_0px_#18181b] sm:flex-row sm:items-center sm:justify-between dark:border-zinc-700 dark:bg-[#121218] dark:shadow-[4px_4px_0px_0px_#000000]">
        <div className="flex items-start gap-4">
          <span
            className={`inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border ${category.accentColor}`}
          >
            <ToolIcon name={category.iconName} className="h-6 w-6" />
          </span>
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-zinc-950 sm:text-3xl dark:text-zinc-50">
              {category.name}
            </h1>
            <p className="mt-1.5 max-w-2xl text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
              {category.description}
            </p>
          </div>
        </div>
        <span className="self-start rounded-full border border-zinc-200 bg-white px-3 py-1 text-xs font-medium text-zinc-700 sm:self-center dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300">
          {tools.length} tools
        </span>
      </div>

      <h2 className="sr-only">Tools in {category.name}</h2>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {tools.map((tool) => (
          <ToolCard key={tool.slug} tool={tool} />
        ))}
      </div>

      <div className="mt-14 border-t border-zinc-200 pt-8 dark:border-zinc-800">
        <h2 className="mb-4 text-sm font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
          Explore Other Categories
        </h2>
        <div className="flex flex-wrap gap-2">
          {CATEGORIES.filter((c) => c.slug !== category.slug).map((other) => (
            <Link
              key={other.slug}
              href={`/categories/${other.slug}`}
              className="rounded-xl border border-zinc-200 bg-white px-3.5 py-2 text-xs font-medium text-zinc-700 transition-colors hover:bg-zinc-100 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300 dark:hover:bg-zinc-800"
            >
              {other.name}
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}
