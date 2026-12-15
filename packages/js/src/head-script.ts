/**
 * Встраиваемый в <head> скрипт: применяет сохранённые тему, стиль оформления и состояние
 * сайдбара до первой отрисовки, чтобы не было мигания. Вставьте строку в <script> до CSS.
 * Исходное значение data-style (из конфигурации) сохраняется в data-style-config.
 */
export const headScript = `(function(){try{var d=document.documentElement,s=localStorage,t=s.getItem('rose:theme');if(t!=='light'&&t!=='dark')t=matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light';d.dataset.theme=t;var y=s.getItem('rose:style');if(d.dataset.style)d.setAttribute('data-style-config',d.dataset.style);if(y==='petal'||y==='rail')d.dataset.style=y;var b=s.getItem('rose:sidebar');if(b==='collapsed')d.dataset.sidebar='collapsed';else if(b==='expanded')delete d.dataset.sidebar}catch(e){}})()`;
