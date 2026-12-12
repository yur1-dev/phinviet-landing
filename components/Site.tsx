"use client";

import { useCallback, useEffect, useState } from "react";
import Hero from "./Hero";
import Menu from "./Menu";

export default function Site() {
  const [open, setOpen] = useState(false);

  const openMenu = useCallback(() => {
    setOpen(true);
    history.replaceState(null, "", "#menu");
  }, []);
  const closeMenu = useCallback(() => {
    setOpen(false);
    history.replaceState(null, "", location.pathname);
  }, []);

  useEffect(() => {
    if (location.hash === "#menu") setOpen(true);
  }, []);
  useEffect(() => {
    document.body.classList.toggle("lock", open);
  }, [open]);

  return (
    <>
      <Hero onOrder={openMenu} />
      <Menu open={open} onClose={closeMenu} />
    </>
  );
}
