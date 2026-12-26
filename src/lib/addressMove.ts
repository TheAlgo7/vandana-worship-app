/**
 * Vandana moved from vandanaapp.vercel.app to vandana.thealgothrim.com.
 *
 * Favourites, setlists and settings live in the browser and belong to one
 * address, so a plain server redirect would leave them behind. This runs first
 * on every page instead:
 * - on the old address it opens the same page on the new one and carries the
 *   saved choices in the part of the link after "#", which is never sent to a
 *   server;
 * - on the new address it saves whatever is not already set there, then cleans
 *   the link.
 *
 * Copies installed from the old address stay on it, because leaving would show
 * a browser bar. Offline visitors stay too, since the new address could not load.
 */
export const ADDRESS_MOVE_SCRIPT = `(function(){try{
var K=["theme","vandana-favourites","vandana-setlist","vandana-setlist-enabled","vandana-default-lang","vandana-font-size","vandana-present-size","vandana-ui-lang","vandana-recently-viewed","vandana-hint-longpress","vandana-updates-last-read"];
var l=location,s=localStorage,d={},k,i;
if(l.hostname==="vandanaapp.vercel.app"){
if(!navigator.onLine||navigator.standalone||matchMedia("(display-mode: standalone)").matches)return;
for(i=0;i<K.length;i++){k=s.getItem(K[i]);if(k!==null)d[K[i]]=k}
l.replace("https://vandana.thealgothrim.com"+l.pathname+l.search+(Object.keys(d).length?"#move="+encodeURIComponent(JSON.stringify(d)):l.hash));
}else if(l.hash.indexOf("#move=")===0){
k=l.hash.slice(6);history.replaceState(null,"",l.pathname+l.search);
d=JSON.parse(decodeURIComponent(k));
for(i=0;i<K.length;i++)if(typeof d[K[i]]==="string"&&s.getItem(K[i])===null)s.setItem(K[i],d[K[i]]);
}}catch(e){}})()`;
