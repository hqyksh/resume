"use client";

import React, { useRef, useState, useEffect } from 'react';
import Image from 'next/image';

const IMAGES = ["/school/scnydx2.jpg", "/school/scnydx.jpg", "/school/scnydx1.png", "/school/scnydxlogo.png"];
const DURATION = 5800;

export const SchoolImage = () => {
    const [num, setNum] = useState(0);
    const progressRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        let last = performance.now();
        let animationFrameId: number;

        function tick(now: number) {
            const elapsed = now - last;

            if (elapsed >= DURATION) {
                setNum((prevNum) => (prevNum >= IMAGES.length - 1 ? 0 : prevNum + 1));
                last = now;
            }

            // 进度条与图片切换共用同一计时，切图时归零
            if (progressRef.current) {
                progressRef.current.style.transform = `scaleX(${Math.min(elapsed / DURATION, 1)})`;
            }

            animationFrameId = requestAnimationFrame(tick);
        }

        animationFrameId = requestAnimationFrame(tick);

        // 清理函数
        return () => {
            if (animationFrameId) {
                cancelAnimationFrame(animationFrameId);
            }
        };
    }, []);

    return (
        <div className="relative w-full aspect-[16/7] xl:aspect-[16/10]">
            {IMAGES.map((src, i) => (
                <Image
                    key={src}
                    src={src}
                    alt="school view"
                    width={800}
                    height={500}
                    className={`
                        absolute inset-0 w-full h-full bg-[#fff]
                        transition-opacity duration-1000 ease-in-out
                        ${i === 3 ? "object-contain": "object-cover"}
                        ${i === num ? 'opacity-100' : 'opacity-0'}
                    `}
                    priority={i === 0}
                />
            ))}

            {/* 紧贴图片底部的切换进度条 */}
            <div className="absolute inset-x-0 bottom-0 z-10 h-1 bg-gray-200/30">
                <div
                    ref={progressRef}
                    className="h-full w-full origin-left bg-gray-200"
                    style={{ transform: 'scaleX(0)', willChange: 'transform' }}
                />
            </div>
        </div>
    );
};
