import { Github } from 'lucide-react';
import { Dictionary } from '@/types';

export default function Footer({dict}: {dict: Dictionary}) {
	return (
		<footer className="border-t border-border py-8 text-sm text-muted-foreground">
			<div className="mx-auto flex max-w-5xl flex-col items-center justify-between gap-3 px-5 sm:flex-row sm:px-8">
				<p>© {new Date().getFullYear()} {dict.footer.copyright}</p>
				<a
					href="https://gitee.com/hqyksh"
					target="_blank"
					rel="noopener noreferrer"
					className="inline-flex items-center gap-1.5 transition-colors hover:text-foreground"
				>
					<Github className="h-4 w-4" />
					GitHub
				</a>
			</div>
		</footer>
	);
}