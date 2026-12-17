import { redirect } from "next/navigation";
import { isAdmin, destroyAdminSession } from "@/lib/admin-auth";
import { db } from "@/lib/db";
import ProductManager from "./product-manager";

export const dynamic = "force-dynamic";

export default async function AdminPage() {
  if (!await isAdmin()) redirect("/admin/login");
  const result = await db.query("select id,name,slug,description,image_url,retail_price_xof,wholesale_price_xof,wholesale_min_quantity,active,sort_order from products order by sort_order,id");
  async function logout() { "use server"; await destroyAdminSession(); redirect("/admin/login"); }
  return <main style={{minHeight:"100vh",background:"#f5f4e9",padding:"32px max(4vw,18px)",color:"#17231a"}}>
    <div style={{maxWidth:1100,margin:"0 auto"}}>
      <header style={{display:"flex",justifyContent:"space-between",alignItems:"center",gap:15,marginBottom:28}}>
        <div><div style={{fontSize:11,letterSpacing:".18em",fontWeight:800,color:"#b83a31"}}>ADMINISTRATION PRIVÉE</div><h1 style={{fontFamily:"Playfair Display",color:"#173d25",margin:"7px 0"}}>SnackbyMorayo</h1><p style={{fontSize:13,color:"#68736a",margin:0}}>Gestion du catalogue</p></div>
        <form action={logout}><button className="smallbtn">Déconnexion</button></form>
      </header>
      <ProductManager initial={result.rows}/>
    </div>
    <style>{`.admin-fields{display:grid;grid-template-columns:1fr 1fr;gap:13px}.admin-fields label{display:grid;gap:6px;font-size:12px;font-weight:700;color:#173d25}.admin-fields input,.admin-fields textarea{width:100%;padding:11px;border:1px solid #e8e8dc;border-radius:8px;background:#fff}.admin-fields textarea{min-height:76px}.admin-fields .wide{grid-column:1/-1}@media(max-width:650px){.admin-fields{grid-template-columns:1fr}.admin-fields .wide{grid-column:auto}}`}</style>
  </main>;
}
