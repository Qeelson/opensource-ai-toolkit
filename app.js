const starterPrompts=[
 {id:"p1",category:"Writing",title:"Make this sound natural",body:"Rewrite the text below so it sounds clear, natural, and human. Keep my original meaning and voice. Avoid unnecessary jargon and overly polished language.\n\nText:\n[Paste text here]"},
 {id:"p2",category:"Writing",title:"Turn notes into a post",body:"Turn these rough notes into a concise, engaging social media post. Start with a clear hook, keep the tone conversational, and do not invent facts.\n\nNotes:\n[Paste notes here]"},
 {id:"p3",category:"Development",title:"Explain code simply",body:"Explain what this code does, step by step. Point out important inputs, outputs, dependencies, and possible edge cases. Assume I understand basic programming but explain unfamiliar concepts.\n\nCode:\n[Paste code here]"},
 {id:"p4",category:"Development",title:"Review code for issues",body:"Review the following code for bugs, security risks, readability, and maintainability. Prioritize actionable findings, explain why each matters, and suggest focused fixes. Do not claim a problem exists unless the code supports it.\n\nCode:\n[Paste code here]"},
 {id:"p5",category:"Learning",title:"Teach me a new topic",body:"Teach me [topic] from the foundations. Use plain language, practical examples, and explain technical terms when they first appear. Finish with a short recap and three questions to check my understanding."},
 {id:"p6",category:"Learning",title:"Compare two ideas",body:"Compare [idea A] and [idea B]. Explain what each means, where they overlap, their key differences, and when each is useful. Use examples and note any important limitations."},
 {id:"p7",category:"Productivity",title:"Break down a big task",body:"Help me turn this goal into a realistic action plan. Break it into small steps, identify dependencies, flag likely obstacles, and suggest the first action I can complete today.\n\nGoal:\n[Describe goal]"},
 {id:"p8",category:"Productivity",title:"Prepare for a meeting",body:"Help me prepare for a meeting about [topic]. Create a concise agenda, list decisions that need to be made, suggest useful questions, and identify information I should bring."}
];
const storageKey="opensource-ai-toolkit-custom-prompts";
let customPrompts=JSON.parse(localStorage.getItem(storageKey)||"[]");
let activeCategory="All",activePrompt=null;
const $=id=>document.getElementById(id);
const categories=["All","Writing","Development","Learning","Productivity","Custom"];
function render(){
 const query=$("search").value.toLowerCase();
 const all=[...starterPrompts,...customPrompts.map(p=>({...p,category:"Custom · "+p.category}))];
 const shown=all.filter(p=>(activeCategory==="All"||(activeCategory==="Custom"?p.id.startsWith("c-"):p.category===activeCategory))&&(p.title+" "+p.body+" "+p.category).toLowerCase().includes(query));
 $("count").textContent=shown.length+" prompts";
 $("filters").innerHTML=categories.map(c=>'<button class="filter '+(c===activeCategory?"active":"")+'" data-category="'+c+'">'+c+'</button>').join("");
 $("prompts").innerHTML=shown.length?shown.map(p=>'<article class="prompt-card"><span class="category">'+escapeHtml(p.category)+'</span><h3>'+escapeHtml(p.title)+'</h3><p>'+escapeHtml(p.body)+'</p><div class="card-actions"><button data-edit="'+p.id+'">Customize</button><button class="secondary" data-copy="'+p.id+'">Copy</button></div></article>').join(""):'<div class="empty">No prompts found. Try another search or category.</div>';
}
function escapeHtml(s){return String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));}
function findPrompt(id){return [...starterPrompts,...customPrompts].find(p=>p.id===id);}
async function copyText(value){try{await navigator.clipboard.writeText(value);return true}catch(e){$("copy-status").textContent="Clipboard access was blocked. Select and copy the text manually.";return false}}
$("filters").addEventListener("click",e=>{const b=e.target.closest("[data-category]");if(b){activeCategory=b.dataset.category;render()}});
$("search").addEventListener("input",render);
$("prompts").addEventListener("click",async e=>{const edit=e.target.closest("[data-edit]"),copy=e.target.closest("[data-copy]");if(edit){activePrompt=findPrompt(edit.dataset.edit);$("edit-text").value=activePrompt.body;$("copy-status").textContent="";$("editor").showModal()}if(copy){const p=findPrompt(copy.dataset.copy);await copyText(p.body);copy.textContent="Copied!";setTimeout(()=>copy.textContent="Copy",1300)}});
$("copy-edit").addEventListener("click",async()=>{await copyText($("edit-text").value);$("copy-status").textContent="Copied to clipboard."});
$("copy-close").addEventListener("click",async()=>{const ok=await copyText($("edit-text").value);if(ok)$("editor").close()});
$("custom-form").addEventListener("submit",e=>{e.preventDefault();customPrompts.push({id:"c-"+Date.now(),title:$("custom-title").value.trim(),category:$("custom-category").value,body:$("custom-body").value.trim()});localStorage.setItem(storageKey,JSON.stringify(customPrompts));e.target.reset();activeCategory="Custom";render()});
render();
