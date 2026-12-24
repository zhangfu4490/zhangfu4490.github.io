export function calculators(html){
 return html.replace(/<!--\s*calc:cpu\s*-->/g,()=>`
<form class="calc" id="cpu" autocomplete="off" novalidate>
 <header><strong>CPU 占用率计算器</strong><div><button type="button" class="example">代入文中算例</button><button type="reset">清空</button></div></header>
 <p>粘贴两次采样的 <code>cpu</code> 汇总行。数据仅在当前页面计算。</p>
 <label>起点 · /proc/stat<input name="before" placeholder="粘贴 cpu 汇总行" spellcheck="false" required></label>
 <label>终点 · /proc/stat<input name="after" placeholder="粘贴 cpu 汇总行" spellcheck="false" required></label>
 <fieldset><legend>同步采集的进程数据（可选）</legend>
 <label>起点 utime + stime<input name="p0" type="number" min="0" step="1" placeholder="tick"></label>
 <label>终点 utime + stime<input name="p1" type="number" min="0" step="1" placeholder="tick"></label>
 <label>窗口长度（秒）<input name="duration" type="number" min="0" step="any" placeholder="实测间隔"></label>
 <label>每秒 tick 数<input name="hz" type="number" min="1" step="1" placeholder="CLK_TCK"></label>
 </fieldset>
 <output aria-live="polite">填入两行数据即可计算系统忙碌率。</output>
</form>`)
}
