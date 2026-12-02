import { Composition, staticFile } from "remotion";
import { loadFont } from "@remotion/fonts";
import { BrandTour, TOUR_FRAMES } from "./BrandTour";
import { LogoReveal, T } from "./LogoReveal";

// Fonts of the app, shared by every composition.
void loadFont({ family: "DMSerif", url: staticFile("fonts/dm-serif-display-latin-400-normal.woff2") });
void loadFont({ family: "DMSerif", url: staticFile("fonts/dm-serif-display-latin-400-italic.woff2"), style: "italic" });
void loadFont({ family: "Jakarta", url: staticFile("fonts/plus-jakarta-sans-latin-wght-normal.woff2"), weight: "100 900" });

export const MyComposition = () => {
  return (
    <>
      <Composition
        id="LogoReveal"
        component={LogoReveal}
        durationInFrames={T.end}
        fps={30}
        width={1080}
        height={1920}
      />
      <Composition
        id="BrandTour"
        component={BrandTour}
        durationInFrames={TOUR_FRAMES}
        fps={30}
        width={1920}
        height={1080}
      />
    </>
  );
};
