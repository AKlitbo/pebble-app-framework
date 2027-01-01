/**
 * A picture with its name under it, lit while picked, such as a theme's preview in a grid of themes. The
 * face lays the cards out. A tap on the picked one does nothing, so it adds no undo step.
 */

import { usePicture } from '../../pictures/source';
import './picture-card.component.scss';

interface Props {
  name: string;
  /** The picture by the name the page asks for it, or null while there is none to show. */
  picture: string | null;
  /** The picture's width over its height, such as `200 / 228`. Left out, it is square. */
  aspect?: string;
  /** Whether the picture is a round watch's, a square with its corners outside the screen, drawn as a circle. */
  round?: boolean;
  picked: boolean;
  onPick: () => void;
}

/**
 * The card. The picture keeps its shape while it is on its way, so a grid of them never jumps as the
 * pictures land.
 *
 * @param props The name, the picture and its shape, whether it is picked, and what picking it does.
 * @return The card.
 */
export function PictureCard({ name, picture, aspect, round = false, picked, onPick }: Props) {
  const address = usePicture(picture || undefined);

  return (
    <button type="button" class="picture-card" data-part="picture-card" aria-pressed={picked} onClick={() => !picked && onPick()}>
      <span class={'picture-card-shot' + (round ? ' is-round' : '')} data-part="picture-card-shot" style={round || !aspect ? undefined : { aspectRatio: aspect }}>
        {address && <img class="picture-card-img" src={address} alt="" />}
      </span>
      <span class="picture-card-name" data-part="picture-card-name">
        {name}
      </span>
    </button>
  );
}
