import { RenderableProps } from "preact";
import { useEffect, useMemo, useState } from "preact/hooks";
import { StashView } from "../stash/StashView";
import "./Navigation.css";
import { Collection } from "../collection/Collection";
import { SaveFiles } from "../save-files/SaveFiles";
import { Catalog } from "../catalog/Catalog";
import { Buffer } from "../buffer/Buffer";
import { Help } from "../help/Help";
import { Settings } from "../settings/Settings";

function NavLink({
  hash,
  isHome,
  children,
}: RenderableProps<{ hash: string; isHome?: boolean }>) {
  const isActive = location.hash === hash || (isHome && location.hash === "");
  return (
    <a class={isActive ? "nav-link active" : "nav-link"} href={hash}>
      {children}
    </a>
  );
}

export function Routes() {
  const [currentHash, setCurrentHash] = useState(location.hash);

  useEffect(() => {
    const listener = () => setCurrentHash(location.hash);
    window.addEventListener("hashchange", listener);
    return () => window.removeEventListener("hashchange", listener);
  }, []);

  const view = useMemo(() => {
    switch (currentHash) {
      case "#saves":
        return <SaveFiles />;
      case "#collection":
        return <Collection />;
      case "#characters":
        return <StashView />;
      case "#catalog":
        return <Catalog />;
      case "#buffer":
        return <Buffer />;
      case "#settings":
        return <Settings />;
      case "#help":
      default:
        return <Help />;
    }
  }, [currentHash]);

  return (
    <>
      <nav id="navigation" data-nosnippet={true}>
        <NavLink hash="#saves">Save files</NavLink>
        <NavLink hash="#collection">Collection</NavLink>
        <NavLink hash="#characters">Characters</NavLink>
        <NavLink hash="#catalog">Item catalog</NavLink>
        <NavLink hash="#buffer">Buffer</NavLink>
        <NavLink hash="#settings">Settings</NavLink>
      </nav>
      <main>{view}</main>
    </>
  );
}
