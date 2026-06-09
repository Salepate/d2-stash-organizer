import { useContext } from "preact/hooks";
import { BufferContext } from "../store/BufferContext";
import { ItemTooltip } from "../items/ItemTooltip";
import { AdditionalInfo } from "../items/AdditionalInfo";
import {
  writeItemBinary,
  wrapInD2rStash,
  wrapAllInD2rStash,
  getItemDimensions,
} from "../../scripts/items/writing/writeItemBinary";
import { PAGE_WIDTH } from "../../scripts/plugy-stash/dimensions";
import "./Buffer.css";
import "../items/Item.css";

function downloadFile(bytes: Uint8Array, filename: string) {
  const blob = new Blob([bytes], { type: "application/octet-stream" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

// Finds the first free top-left cell where a `width`x`height` item fits
// without overlapping cells already taken by previously placed items.
function findFreeSlot(
  occupied: Set<string>,
  width: number,
  height: number
): { x: number; y: number } {
  for (let y = 0; ; y++) {
    for (let x = 0; x <= PAGE_WIDTH - width; x++) {
      let fits = true;
      for (let dx = 0; dx < width && fits; dx++) {
        for (let dy = 0; dy < height; dy++) {
          if (occupied.has(`${x + dx},${y + dy}`)) {
            fits = false;
            break;
          }
        }
      }
      if (fits) return { x, y };
    }
  }
}

export function Buffer() {
  const { items, removeItem, clearBuffer } = useContext(BufferContext);

  if (items.length === 0) {
    return (
      <p class="buffer-empty">
        No items in buffer. Browse the <a href="#catalog">Item catalog</a> and
        click an item to add it.
      </p>
    );
  }

  function downloadItem(index: number) {
    const { item, opts } = items[index];
    try {
      const itemBytes = writeItemBinary(item, opts);
      const bytes = wrapInD2rStash(itemBytes);
      downloadFile(bytes, "SharedStashSoftCoreV2.d2i");
    } catch (e) {
      console.error("Failed to generate item binary", e);
    }
  }

  function downloadAll() {
    try {
      const occupied = new Set<string>();
      const allBytes = items.map(({ item, opts }) => {
        const { width, height } = getItemDimensions(item, opts);
        const position = findFreeSlot(occupied, width, height);
        for (let dx = 0; dx < width; dx++) {
          for (let dy = 0; dy < height; dy++) {
            occupied.add(`${position.x + dx},${position.y + dy}`);
          }
        }
        return writeItemBinary(item, { ...opts, position });
      });
      const stash = wrapAllInD2rStash(allBytes);
      downloadFile(stash, "SharedStashSoftCoreV2.d2i");
    } catch (e) {
      console.error("Failed to generate stash binary", e);
    }
  }

  return (
    <>
      <div class="buffer-toolbar">
        <span>
          {items.length} item{items.length !== 1 ? "s" : ""} in buffer
        </span>
        <button class="button" onClick={downloadAll}>
          Download all as .d2i
        </button>
        <button class="button sidenote" onClick={clearBuffer}>
          Clear buffer
        </button>
      </div>
      <table id="collection" class="buffer-table">
        <thead>
          <tr class="sidenote">
            <th>Item</th>
            <th>Characteristics</th>
            <th>Options</th>
            <th></th>
          </tr>
        </thead>
        <tbody>
          {items.map(({ item, opts }, index) => (
            <tr class="item" key={index}>
              <th scope="row" aria-label={item.name}>
                <ItemTooltip item={item} />
              </th>
              <td>
                <AdditionalInfo item={item} />
              </td>
              <td class="buffer-opts">
                {opts.ethereal && <span class="buffer-tag">Ethereal</span>}
                {opts.baseCode && (
                  <span class="buffer-tag">{opts.baseCode}</span>
                )}
              </td>
              <td class="buffer-actions">
                <button
                  onClick={() => downloadItem(index)}
                  title="Download as .d2i"
                >
                  ↓
                </button>
                <button onClick={() => removeItem(index)} title="Remove">
                  ✕
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </>
  );
}
