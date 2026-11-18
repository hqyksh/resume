'use client';

import React, { useState } from 'react'
import { TypeAnimation } from 'react-type-animation';
import Image from 'next/image';
import { ArrowDownToLine, Github, Globe } from "lucide-react";

import { Dictionary } from '@/types';
import type { WallColumnData } from './heroWall';

// 总墙高固定 644px（较原 700px 降低 8%），所有列上下边界严格对齐
const WALL_HEIGHT = 644;

export default function Hello({dict, wall}: {dict: Dictionary; wall: WallColumnData[]}) {
	const content = dict.home;
	// 悬停时出现浮层并暂停滚动，移开恢复
	const [hovering, setHovering] = useState(false);

	return (
		<div className='relative isolate overflow-hidden bg-gray-200 dark:bg-neutral-950'>
			{/* 左侧文字阅读底板：多层渐变叠加，右缘柔和融入图片墙 */}
			<div className='hero-copy-panel pointer-events-none absolute inset-y-0 left-0 z-0 hidden lg:block' />

			{/* 文字区浮在背景之上；容器本身不拦截鼠标，便于桌面端悬停图片 */}
			<div className='pointer-events-none relative z-10 mx-auto flex w-full max-w-[1680px] flex-col justify-center px-5 sm:px-10 lg:min-h-[644px] lg:px-16'>
				{/* 小屏文字区使用单张背景图，项目墙继续展示在下方 */}
				<div className='absolute inset-0 z-0 lg:hidden'>
					<Image
						src='/bg3.jpg'
						alt=''
						fill
						priority
						sizes='100vw'
						className='object-cover object-center'
					/>
					<div className='absolute inset-0 bg-gray-200/80 dark:bg-black/45' />
					<div className='absolute inset-0 bg-gradient-to-r from-gray-200 via-gray-200/70 to-transparent dark:from-black/55 dark:via-black/20' />
				</div>
				<div className='pointer-events-auto relative z-10 max-w-[620px] pt-12 pb-10 sm:pt-16 sm:pb-14 lg:py-20'>
					<TypeAnimation className="text-black/70 dark:text-white/70 text-lg lg:text-xl my-2 w-full pt-2 min-h-17"
						sequence={[
							content.intro.startDelay,
							content.intro.start,
							content.intro.deleteDelay,
							content.intro.end,
							content.intro.restartDelay,
						]}
						speed={content.intro.speed}
						deletionSpeed={content.intro.deletionSpeed}
						wrapper={content.intro.wrapper}
						repeat={Infinity}
					/>

					<section className='text-black dark:text-white'>
						<h1 className="text-4xl sm:text-5xl lg:text-6xl mt-6 logo-name font-light leading-[1.05]">
							{content.header.name}
						</h1>
						<h1 className="text-xl lg:text-4xl my-5 font-thin text-black/80 dark:text-white/90">
							{content.header.usp}
						</h1>
						<p className="text-base lg:text-xl leading-8 text-black/70 dark:text-white/70">
							{content.paragraph}
						</p>
					</section>

					<section className='mt-10 flex flex-col justify-between gap-5 sm:flex-row sm:justify-start'>
						<a href="mailto:alexy55@163.com" target="_blank" className="flex flex-1 sm:flex-none justify-center bg-blue-800 text-white items-center rounded-4xl py-3 px-15 font-bold hover:bg-blue-700 cursor-pointer active:ring-blue-600 active:ring-2 hover:-translate-y-1 transition-all duration-150 ease-in-out hover:shadow-md">
							{content.buttons.primary}
						</a>
						
						<a
							href="/icons/Evanzhou-fullstack-developer.pdf"
							target="_blank"
							download
							className="flex flex-1 sm:flex-none items-center justify-center bg-white text-gray-800 border dark:border-gray-800 border-gray-400 rounded-4xl py-3 px-12 font-bold hover:bg-gray-50 cursor-pointer active:ring-blue-600 active:ring-2  hover:-translate-y-1 transition-all duration-150 ease-in-out hover:shadow-md"
						>
							<ArrowDownToLine />{content.buttons.secondary}
						</a>
					</section>
				</div>
			</div>

			{/* 小屏在文字下方保留项目滚动条带，桌面端铺满整个 hero 作为底图 */}
			<div className='relative z-0 h-[260px] overflow-hidden sm:h-[320px] lg:absolute lg:inset-0 lg:-z-10 lg:h-full'>
				<div className={`hero-wall-track flex h-full w-max ${hovering ? 'hero-wall-paused' : ''}`}>
					{[0, 1].map((copy) => (
						<div key={copy} className='flex h-full' aria-hidden={copy === 1}>
							{wall.map((column, columnIndex) => (
								<div
									key={columnIndex}
									className='mr-2.5 flex h-full flex-row gap-2.5 lg:flex-col'
									style={{ '--col-w': `${column.width}px` } as React.CSSProperties}
								>
									{column.tiles.map((tile) => {
										const hasGithub = Boolean(tile.github);
										const hasOnline = Boolean(tile.online);
										const hasLink = hasGithub || hasOnline;
										const githubLabel = tile.github?.replace(/^https?:\/\//, '');

										return (
											<div
												key={tile.src}
												className='group relative shrink-0 h-[260px] sm:h-[320px] lg:h-[var(--tile-h)] lg:w-[var(--col-w)]'
												style={
													{
														aspectRatio: String(tile.ratio),
														'--tile-h': `${tile.spanH}px`,
													} as React.CSSProperties
												}
												onMouseEnter={() => hasLink && setHovering(true)}
												onMouseLeave={() => setHovering(false)}
											>
												<Image
													src={tile.src}
													alt={tile.title}
													fill
													unoptimized
													loading='eager'
													className='object-contain'
												/>
												{hasLink && (
													<div className='pointer-events-none absolute inset-0 z-20 flex items-center justify-center p-3 opacity-0 transition-opacity duration-200 ease-out group-hover:opacity-100'>
														<div className='pointer-events-auto w-full max-w-[320px] translate-y-1 rounded-md bg-white p-4 shadow-[0_12px_32px_-12px_rgba(0,0,0,0.35)] transition-transform duration-200 ease-out group-hover:translate-y-0'>
															<p className='text-sm font-semibold leading-5 text-neutral-900'>{tile.title}</p>
															{tile.description && (
																<p className='mt-1.5 line-clamp-2 text-xs leading-5 text-neutral-700'>
																	{tile.description}
																</p>
															)}
															{hasOnline && (
																<a
																	href={tile.online}
																	target='_blank'
																	rel='noreferrer'
																	className='mt-2.5 inline-flex items-center gap-1.5 text-xs text-blue-700 transition-colors hover:text-blue-600'
																>
																	<Globe size={13} />
																	{dict.home.online}
																</a>
															)}
															{hasGithub && (
																<a
																	href={tile.github}
																	target='_blank'
																	rel='noreferrer'
																	className='mt-2.5 flex w-fit items-center gap-1.5 text-xs text-blue-700 transition-colors hover:text-blue-600'
																>
																	<Github size={13} />
																	{githubLabel}
																</a>
															)}
														</div>
													</div>
												)}
											</div>
										);
									})}
								</div>
							))}
						</div>
					))}
				</div>
				{/* 桌面端上下边缘遮罩：让图片与导航、下方内容自然衔接 */}
				<div className='hero-wall-scrim pointer-events-none absolute inset-0 hidden lg:block' />
			</div>
		</div>
	)
}
