'use client';

import React, { useState } from 'react'
import { TypeAnimation } from 'react-type-animation';
import Image from 'next/image';
import { ArrowDownToLine, Github, Globe } from "lucide-react";

import { Dictionary } from '@/types';
import type { WallColumnData } from './heroWall';

export default function Hello({dict, wall}: {dict: Dictionary; wall: WallColumnData[]}) {
	const content = dict.home;
	// 悬停时出现浮层并暂停滚动，移开恢复
	const [hovering, setHovering] = useState(false);

	return (
		<section className='relative isolate overflow-hidden border-b border-border bg-background'>
			{/* 背景图：低透明度铺在文字区后方，叠加渐变保证正文可读 */}
			<div aria-hidden className='pointer-events-none absolute inset-x-0 top-0 -z-10 h-[600px] overflow-hidden'>
				<Image
					src='/bg3.jpg'
					alt=''
					fill
					priority
					sizes='100vw'
					className='object-cover object-center opacity-20 dark:opacity-30'
				/>
				<div className='absolute inset-0 bg-gradient-to-b from-background/40 via-background/75 to-background' />
				<div className='absolute inset-0 bg-gradient-to-r from-background/70 via-background/20 to-transparent' />
			</div>

			{/* 文字区：左对齐、单列窄版心，保持海外作品集的阅读节奏 */}
			<div className='mx-auto w-full max-w-5xl px-5 pb-14 pt-16 sm:px-8 sm:pt-20 lg:pb-20 lg:pt-24'>
				<p className='font-code text-xs uppercase tracking-[0.18em] text-brand'>
					{content.eyebrow}
				</p>

				<h1 className='mt-5 font-display text-5xl font-medium leading-[1.1] tracking-[-0.02em] text-foreground sm:text-6xl lg:text-7xl'>
					{content.header.name}
				</h1>

				<div className='mt-4 min-h-12 text-base sm:text-lg'>
					<TypeAnimation
						className='font-code text-brand'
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
				</div>

				<p className='mt-3 max-w-[62ch] text-base leading-7 text-muted-foreground sm:text-lg sm:leading-8'>
					{content.paragraph}
				</p>

				<div className='mt-9 flex flex-col gap-3 sm:flex-row sm:items-center'>
					<a
						href="mailto:alexy55@163.com"
						target="_blank"
						className='inline-flex h-11 items-center justify-center rounded-full bg-brand px-7 text-sm font-medium text-brand-foreground transition-opacity duration-200 hover:opacity-90'
					>
						{content.buttons.primary}
					</a>
					<a
						href="/icons/Evanzhou-fullstack-developer.pdf"
						target="_blank"
						download
						className='inline-flex h-11 items-center justify-center gap-2 rounded-full border border-border px-6 text-sm font-medium text-foreground transition-colors duration-200 hover:bg-muted'
					>
						<ArrowDownToLine className='h-4 w-4' />
						{content.buttons.secondary}
					</a>
				</div>
			</div>

			{/* 作品拼贴带：横向慢速流动，边缘柔化，悬停项目图时暂停并浮出信息卡 */}
			<div
				className='hero-wall-band relative h-[260px] overflow-hidden border-t border-border sm:h-[320px]'
				onMouseEnter={() => setHovering(true)}
				onMouseLeave={() => setHovering(false)}
			>
				<div className={`hero-wall-track flex h-full w-max items-start ${hovering ? 'hero-wall-paused' : ''}`}>
					{[0, 1].map((copy) => (
						<div key={copy} className='flex h-full' aria-hidden={copy === 1}>
							{wall.map((column, columnIndex) => (
								<div
									key={columnIndex}
									className='mr-2.5 flex h-full flex-row gap-2.5 lg:mt-[var(--col-offset)] lg:h-auto lg:flex-col'
									style={
										{
											'--col-w': `${column.width}px`,
											'--col-offset': `${column.offset}px`,
										} as React.CSSProperties
									}
								>
									{column.tiles.map((tile) => {
										const hasGithub = Boolean(tile.github);
										const hasOnline = Boolean(tile.online);
										const hasLink = hasGithub || hasOnline;
										const githubLabel = tile.github?.replace(/^https?:\/\//, '');

										return (
											<div
												key={tile.src}
												className='group relative h-[260px] shrink-0 sm:h-[320px] lg:h-[var(--tile-h)] lg:w-[var(--col-w)]'
												style={
													{
														aspectRatio: String(tile.ratio),
														'--tile-h': `${tile.spanH}px`,
													} as React.CSSProperties
												}
											>
												<Image
													src={tile.src}
													alt={tile.title}
													fill
													priority={copy === 0 && columnIndex < 3}
													sizes={`(max-width: 639px) ${Math.round(260 * tile.ratio)}px, (max-width: 1023px) ${Math.round(320 * tile.ratio)}px, ${Math.round(tile.spanH * tile.ratio)}px`}
													className='object-contain'
												/>
												{hasLink && (
													<div className='pointer-events-none absolute inset-0 z-20 flex items-center justify-center p-3 opacity-0 transition-opacity duration-200 ease-out group-hover:opacity-100'>
														<div className='pointer-events-auto w-[300px] shrink-0 translate-y-1 rounded-lg border border-border bg-popover p-4 text-popover-foreground shadow-lg transition-transform duration-200 ease-out group-hover:translate-y-0'>
															<p className='break-words text-sm font-semibold leading-5'>{tile.title}</p>
															{tile.description && (
																<p className='mt-1.5 line-clamp-2 break-words text-xs leading-5 text-muted-foreground'>
																	{tile.description}
																</p>
															)}
															{hasOnline && (
																<a
																	href={tile.online}
																	target='_blank'
																	rel='noreferrer'
																	className='mt-2.5 inline-flex max-w-full items-center gap-1.5 break-words text-xs text-brand transition-opacity hover:opacity-80'
																>
																	<Globe size={13} className='shrink-0' />
																	<span className='min-w-0'>{dict.home.online}</span>
																</a>
															)}
															{hasGithub && (
																<a
																	href={tile.github}
																	target='_blank'
																	rel='noreferrer'
																	className='mt-2.5 flex w-full min-w-0 items-start gap-1.5 text-xs text-brand transition-opacity hover:opacity-80'
																>
																	<Github size={13} className='mt-0.5 shrink-0' />
																	<span className='min-w-0 break-all'>{githubLabel}</span>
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
			</div>
		</section>
	)
}
