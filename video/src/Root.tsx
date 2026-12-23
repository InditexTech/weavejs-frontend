import { Composition } from "remotion";
import WeaveReel, { meta as weaveReelMeta } from "./videos/weavejs-reel";

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition id="weavejs-reel" component={WeaveReel} {...weaveReelMeta} />
    </>
  );
};
