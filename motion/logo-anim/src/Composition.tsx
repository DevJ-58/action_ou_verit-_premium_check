import { Composition } from "remotion";
import { LogoReveal, T } from "./LogoReveal";

export const MyComposition = () => {
  return (
    <Composition
      id="LogoReveal"
      component={LogoReveal}
      durationInFrames={T.end}
      fps={30}
      width={1080}
      height={1920}
    />
  );
};
