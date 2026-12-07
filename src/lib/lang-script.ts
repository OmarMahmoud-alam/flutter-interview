// Plain module (not "use client") so the server layout gets the actual string.
export const LANG_KEY = "fi-lang";

/** Runs in <head> before paint so the page never flashes the wrong language or direction. */
export const langScript = `try{if(localStorage.getItem('${LANG_KEY}')==='ar'){var h=document.documentElement;h.dataset.lang='ar';h.dir='rtl';h.lang='ar'}}catch(e){}`;
