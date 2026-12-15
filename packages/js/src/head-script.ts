/**
 * Встраиваемый в <head> скрипт: применяет сохранённую тему и состояние сайдбара
 * до первой отрисовки, чтобы не было мигания. Вставьте строку в <script> до CSS.
 */
export const headScript = `(function(){try{var d=document.documentElement,s=localStorage,t=s.getItem('rose:theme');if(t!=='light'&&t!=='dark')t=matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light';d.dataset.theme=t;if(s.getItem('rose:sidebar')==='collapsed')d.dataset.sidebar='collapsed'}catch(e){}})()`;
