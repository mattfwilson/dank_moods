import { Suspense } from "react";
import { ThemeBrowser } from "@/components/theme-browser/ThemeBrowser";
import { ThemeUrlLoader } from "@/components/ThemeUrlLoader";

export default function Home() {
  return (
    <>
      <Suspense>
        <ThemeUrlLoader />
      </Suspense>
      <ThemeBrowser />
    </>
  );
}
