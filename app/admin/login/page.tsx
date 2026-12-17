import LoginForm from "./login-form";

export default function AdminLoginPage() {
  return <main style={{minHeight:"100vh",display:"grid",placeItems:"center",padding:20,background:"#f5f4e9"}}>
    <section style={{width:"100%",maxWidth:430,background:"#fff",borderRadius:20,padding:32,boxShadow:"0 15px 50px #173d2515"}}>
      <div style={{fontSize:11,letterSpacing:".2em",fontWeight:800,color:"#b83a31"}}>ESPACE PRIVÉ</div>
      <h1 style={{fontFamily:"Playfair Display",color:"#173d25",marginBottom:8}}>SnackbyMorayo</h1>
      <p style={{color:"#68736a",fontSize:14,marginBottom:24}}>Connecte-toi pour administrer la boutique.</p>
      <LoginForm/>
      <a href="/" style={{display:"inline-block",marginTop:22,fontSize:12,color:"#68736a"}}>← Retour à la boutique</a>
    </section>
  </main>;
}
