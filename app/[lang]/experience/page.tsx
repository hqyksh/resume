import React from 'react';
import Image from 'next/image';
import FramerWrapper from "@/components/animation/FramerWrapper";
import Heading from "@/components/Heading";
import { Metadata } from "next";
import LocaleLink from '@/components/LocaleLink';
import { getDictionary } from '@/dictionaries';
import experienceList from '@/content/experience.json';
import { buildPageMetadata, normalizeLocale } from '@/lib/seo';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ lang: string }>;
}): Promise<Metadata> {
  const { lang } = await params;
  return buildPageMetadata({
    lang: normalizeLocale(lang),
    path: "/experience",
    page: "experience",
  });
}

const ExperiencePage = async ({
  params
}: {
  params: Promise<{ lang: string; slug?: string[] }>
}) => {
    const { lang } = await params as { lang: 'en' | 'zh' };
    const dict = await getDictionary(lang as 'en' | 'zh');
  
    const content = dict.experience;
  return (
    <div className='mx-auto mb-16 w-full max-w-5xl px-5 sm:px-8'>
      <Heading>{dict.navLink.find((l) => l.path === '/experience')?.title}</Heading>
      <div className="mb-10 mt-4 flex flex-col gap-3">
        <FramerWrapper y={0} x={200}>
          <p className="text-lg text-muted-foreground max-sm:text-base">
            {content.subTitle}
          </p>
        </FramerWrapper>
      </div>

      <div className='mt-10 sm:grid sm:grid-cols-2 md:grid-cols-3 gap-8'>
      {
        experienceList.map((item, index) => {
           return <LocaleLink key={index} href={`/experience/${item.id}?modal=true`}>
            <div className="card bg-card text-card-foreground shadow-sm transition-all duration-300 hover:-translate-y-0.5 hover:shadow-md h-[405px] mb-4 md:mb-0">
              <figure className="relative h-[250px]">
                <Image
                  fill
                  className='object-center object-cover'
                  src={item.logo}
                  alt={item.title}
                  sizes="(max-width: 640px) 100vw, (max-width: 768px) 50vw, 33vw" />
              </figure>
              <div className="card-body">
                <h2 className="card-title">{item.title}</h2>
                <p className="">{item.industry}</p>
                <p className="font-bold">{item.job}</p>
                <p className="">{item.time}</p>
              </div>
            </div>
          </LocaleLink>
        })
      }
      </div>
    </div>
  )
}

export default ExperiencePage
