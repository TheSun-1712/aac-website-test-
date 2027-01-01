import { useState } from "react";
import Head from "next/head";
import { useRouter } from "next/router";
import GarcyNavbar from "@/components/garcy/GarcyNavbar";
import GarcyFooter from "@/components/garcy/GarcyFooter";
import GarcyCommandPalette from "@/components/garcy/GarcyCommandPalette";
import GarcyCaseStudies from "@/components/garcy/GarcyCaseStudies";
import NewspaperDeskStage from "@/components/garcy/NewspaperDeskStage";
import AgenticBlueprintLoader from "@/components/garcy/AgenticBlueprintLoader";
import { useDatabase } from "@/hooks/useDatabase";

export default function NewsDetailPage() {
  const router = useRouter();
  const { id } = router.query;
  const { data: newsData, loading } = useDatabase("news");
  const [searchOpen, setSearchOpen] = useState(false);
  const [caseStudiesOpen, setCaseStudiesOpen] = useState(false);

  const activeItem = Array.isArray(newsData)
    ? newsData.find((item) => item.id === id || item._id === id)
    : null;

  return (
    <>
      <Head>
        <title>
          {activeItem?.title ? `${activeItem.title} // THE AAC CHRONICLE` : "THE AAC CHRONICLE // AAC GRIET"}
        </title>
        <meta
          name="description"
          content={
            activeItem?.content
              ? activeItem.content.slice(0, 155)
              : "News dispatch from the Advanced Academic Center at GRIET Hyderabad."
          }
        />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
      </Head>

      <main
        className="stage news-page relative min-h-screen"
        style={{ background: "#0b0704", color: "var(--aac-text-primary)" }}
      >
        <GarcyNavbar
          onOpenSearch={() => setSearchOpen(true)}
          onOpenCaseStudies={() => setCaseStudiesOpen(true)}
        />

        <div className="w-full pt-16">
          {loading && (!newsData || newsData.length === 0) ? (
            <AgenticBlueprintLoader targetPath={router.asPath || "/News/record"} inline />
          ) : (
            <NewspaperDeskStage items={newsData || []} initialSelectedId={id ? String(id) : null} />
          )}
        </div>

        <GarcyFooter />

        <GarcyCommandPalette isOpen={searchOpen} onClose={() => setSearchOpen(false)} />
        <GarcyCaseStudies isOpen={caseStudiesOpen} onClose={() => setCaseStudiesOpen(false)} />
      </main>
    </>
  );
}
