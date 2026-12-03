"use client";

import { useEffect } from "react";
import { motion as m, useAnimation } from "framer-motion";
import { useInView } from "react-intersection-observer";
import Badges from "./badge";
import Image from "next/image";

export default function FeaturedProject({ content, contentLang, index }: {
  content: any;
  contentLang: any;
  index: number;
}) {
  const {
    tools,
    framework,
    programming
  } = content;
  
  const {
    programmingTitle,
    frameworkTitle,
    toolsTitle,
    project,
    descriptionTitle
  } = contentLang;

  const controls = useAnimation();
// 1. triggerOnce: false → true，避免每次滚动都重新触发动画
  const { ref, inView } = useInView({
    threshold: 0.25,
    triggerOnce: true,
  });

  useEffect(() => {
    if (inView) {
      controls.start("visible");
    }
    if (!inView) {
      controls.start("hidden");
    }
  }, [controls, inView]);

  return (
    <div
      className="relative mb-5 flex flex-col rounded-xl border border-border bg-card p-6 text-card-foreground sm:p-8"
    >
      <div className="flex flex-col gap-2 shrink">
        <div className=" gap-2 min-h-4/5">
          <div className="flex1">
            <div className="mt-2">
              <div className="text-lg font-semibold tracking-tight mb-4">{programmingTitle}</div>
              <Badges
                list={programming}
                block="stack"
                fullContainer={false}
                color={false}
              />
            </div>

            <div className="mt-8">
              <div className="text-lg font-semibold tracking-tight mb-4">{frameworkTitle}</div>
              <Badges
                list={framework}
                block="stack"
                fullContainer={false}
                color={false}
              />
            </div>

            <div className="mt-8">
              <div className="text-lg font-semibold tracking-tight mb-4">{toolsTitle}</div>
              <Badges
                list={tools}
                block="stack"
                fullContainer={false}
                color={false}
              />
            </div>
          </div>

        </div>
      </div>
    </div>
  );
}

const container = {
  hidden: {
    transition: {
      delayChildren: 0.125,
      staggerChildren: 0.0625,
    },
  },
  visible: {
    transition: {
      delayChildren: 0.125,
      staggerChildren: 0.25,
    },
  },
  rest: {
    transition: {
      delayChildren: 0,
      staggerChildren: 0,
    },
  },
  hover: {
    transition: {
      delayChildren: 0,
      staggerChildren: 0,
    },
  },
};