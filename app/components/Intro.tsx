import Image from "next/image";
import profile from "../../public/profile.jpg";
import { Card, CardContent } from "@/components/ui/card";
import { HackerName } from "./HackerName";

export function Intro() {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-8 gap-4 p-6 lg:p-8">
      <Image
        src={profile}
        alt="Shen Haoming"
        className="col-span-1 lg:col-span-3 h-[300px] lg:h-[500px] w-full object-cover object-top rounded-xl bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 order-1 lg:order-2"
        priority
        placeholder="blur"
        sizes="(max-width: 1024px) 100vw, 40vw"
      />
      <div className="intro-fade-in col-span-1 lg:col-span-5 h-full order-2 lg:order-1 relative" style={{ animationDelay: "0.08s" }}>
        <Card className="w-full h-full min-h-[400px] lg:min-h-[300px] border-slate-200 bg-slate-50 shadow-none dark:border-slate-800 dark:bg-slate-950 relative overflow-hidden">
          <CardContent className="p-6 h-full flex flex-col justify-center relative z-10">
            <div className="max-w-lg">
              <div className="intro-fade-in" style={{ animationDelay: "0.2s" }}>
                  <HackerName />
              </div>
              <h2 className="intro-fade-in text-2xl lg:text-2xl font-semibold mt-6 text-gray-800 dark:text-gray-200" style={{ animationDelay: "0.32s" }}>
                Software Developer
              </h2>
              <p className="intro-fade-in text-lg lg:text-lg font-normal mt-6 text-gray-600 dark:text-gray-400 leading-relaxed" style={{ animationDelay: "0.44s" }}>
              Passionate about building innovative software, AI engineering, and developing intelligent systems.
              </p>

            <div className="intro-fade-in" style={{ animationDelay: "0.56s" }}>
                <a
                  href="mailto:lbb54188@gmail.com"
                  className="group mt-6 inline-flex min-h-11 items-center rounded-md bg-slate-950 px-5 py-3 font-medium text-white transition-colors duration-200 hover:bg-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 dark:bg-white dark:text-slate-950 dark:hover:bg-primary dark:hover:text-primary-foreground"
                >
                  Get in touch
                </a>
            </div>
            
            <div className="intro-fade-in flex gap-4 mt-4" style={{ animationDelay: "0.68s" }}>
              <a
                href="https://www.linkedin.com/in/shen-haoming/"
                target="_blank"
                rel="noopener noreferrer"
                className="min-h-11 px-5 py-3 bg-white dark:bg-gray-900 hover:bg-slate-100 dark:hover:bg-slate-800 text-gray-800 dark:text-white font-medium rounded-md transition-colors duration-200 flex items-center gap-2 border border-gray-200 dark:border-gray-700 group"
              >
                <Image
                  src="/linkedin.png"
                  alt=""
                  width={24}
                  height={24}
                  className="h-6 w-auto group-hover:scale-110 transition-transform duration-200"
                />
                LinkedIn
              </a>
              
              <a
                href="https://github.com/Haoming9527"
                target="_blank"
                rel="noopener noreferrer"
                className="min-h-11 px-5 py-3 bg-white dark:bg-gray-900 text-gray-800 dark:text-white font-medium rounded-md hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors duration-200 flex items-center gap-2 border border-gray-200 dark:border-gray-700 group"
              >
                <Image
                  src="/github_light.png"
                  alt=""
                  width={20}
                  height={20}
                  className="h-5 w-auto dark:hidden group-hover:scale-110 transition-transform duration-200"
                />
                <Image
                  src="/github_dark.png"
                  alt=""
                  width={20}
                  height={20}
                  className="h-5 w-auto hidden dark:block group-hover:scale-110 transition-transform duration-200"
                />
                GitHub
              </a>
            </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
