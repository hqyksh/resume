import FeaturedProject from "../featured";
import SectionTitle from "../SectionTitle";
import content from "@/content/featured.json";

import { Dictionary } from '@/types';

export default function FeaturedProjects({dict}: {dict: Dictionary}) {
  const contentLang = dict.home;
  
  return (
    <section className="mx-auto mt-16 mb-20 w-full max-w-5xl px-5 sm:mt-24 sm:px-8">
      <SectionTitle
        title={contentLang.title}
        preTitle={contentLang.preTitle}
        subTitle={contentLang.subTitle}
      />

      {content.map((data, index) => {
        return <FeaturedProject content={data} contentLang={contentLang} index={index} key={index} />;
      })}
    </section>
  );
}
