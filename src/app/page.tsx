import HomeProse from "@content/home.mdx";
import { GitHubIcon, LinkedInIcon, SubstackIcon } from "@/components/SocialIcons";
import { proseComponents } from "@/lib/home-prose-components";

export default function About() {
  return (
    <div>
      {/* Hero */}
      <section className="px-6 pt-20 pb-14 sm:pb-16">
        <div className="mx-auto max-w-3xl">
          <div className="flex flex-col items-center gap-10 sm:flex-row sm:items-end sm:gap-16">
            <div className="animate-fade-up relative">
              <img
                src="/headshot.jpeg"
                alt="Albert Xu"
                className="h-72 w-72 rounded-3xl object-cover shadow-[8px_8px_0_var(--border)]"
              />
            </div>
            <div className="animate-fade-up delay-1 flex-1 text-center sm:text-left">
              <h1 className="text-4xl font-bold leading-tight tracking-tight sm:text-5xl">
                Hi, I&apos;m Albert.
              </h1>
              <p className="mt-5 text-lg leading-relaxed text-muted">
                Technical writer at YouTube
              </p>
              <div className="mt-8 flex flex-wrap gap-4 max-sm:justify-center">
                <a
                  href="/portfolio"
                  className="inline-flex items-center gap-2 rounded-full bg-foreground px-5 py-2.5 text-sm font-medium text-background transition-colors hover:bg-[#333]"
                >
                  Writing samples &rarr;
                </a>
                <a
                  href="https://www.linkedin.com/in/albertxu451/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-full border border-border px-5 py-2.5 text-sm font-medium transition-colors hover:border-muted"
                >
                  <LinkedInIcon />
                  LinkedIn
                </a>
                <a
                  href="https://github.com/xu-albert"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-full border border-border px-5 py-2.5 text-sm font-medium transition-colors hover:border-muted"
                >
                  <GitHubIcon />
                  GitHub
                </a>
                <a
                  href="https://albertwxu.substack.com/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-full border border-border px-5 py-2.5 text-sm font-medium transition-colors hover:border-muted"
                >
                  <SubstackIcon />
                  Substack
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Content */}
      <div className="mx-auto max-w-3xl px-6 pb-16">
        {/* animate-fade-up moved from the first section to this wrapper when the
            copy moved out to MDX, so the whole block shares the one load
            animation. Everything past the first section is below the fold at
            load, so it reads the same. */}
        <div className="animate-fade-up delay-2">
          <HomeProse components={proseComponents} />
        </div>
      </div>
    </div>
  );
}
