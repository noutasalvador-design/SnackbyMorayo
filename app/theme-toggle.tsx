"use client";
import {useEffect,useState} from "react";

type Theme="light"|"dark";
export default function ThemeToggle(){
 const [theme,setTheme]=useState<Theme>("light");
 useEffect(()=>{
  const saved=window.localStorage.getItem("snackby-morayo-theme");
  const initial:Theme=saved==="dark"||saved==="light"?saved:(window.matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light");
  setTheme(initial);
  document.documentElement.dataset.theme=initial;
 },[]);
 function changeTheme(){
  const next:Theme=theme==="dark"?"light":"dark";
  setTheme(next);
  document.documentElement.dataset.theme=next;
  window.localStorage.setItem("snackby-morayo-theme",next);
 }
 return <button type="button" className="theme-toggle" onClick={changeTheme} aria-label={theme==="dark"?"Activer le mode clair":"Activer le mode sombre"} title={theme==="dark"?"Passer en mode clair":"Passer en mode sombre"}>
  <span aria-hidden="true">{theme==="dark"?"☀":"☾"}</span><span>{theme==="dark"?"Mode clair":"Mode sombre"}</span>
 </button>;
}
