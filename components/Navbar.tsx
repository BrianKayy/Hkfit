"use client";
import ArrowIcon from "@/components/ArrowIcon";
import Link from "next/link";
import BrandLogo from "./BrandLogo";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { useCart } from "./CartProvider";
const links = [{label:"Collection",href:"/apparel"},{label:"Women",href:"/collections/womens-activewear"},{label:"Men",href:"/collections/mens-activewear"},{label:"Our world",href:"/about"}];
export default function Navbar(){const pathname=usePathname();const [menuOpen,setMenuOpen]=useState(false);const {count}=useCart();return <header className="site-header"><div className="announcement">
  <Link href="/cart#first-order-gift">A free gift with your first order</Link>
  <span aria-hidden="true"> · </span><span>UAE delivery within 3 days</span>
</div><nav className="navbar" aria-label="Main navigation"><button className="menu-toggle" aria-label={menuOpen?"Close menu":"Open menu"} aria-expanded={menuOpen} aria-controls="mobile-menu" onClick={()=>setMenuOpen(!menuOpen)}><span/><span/></button><div className="desktop-links">{links.map(l=><Link className="nav-link" key={l.label} href={l.href} aria-current={pathname===l.href?"page":undefined}>{l.label}</Link>)}</div><Link className="brand" href="/" aria-label="HKFitness home"><BrandLogo /></Link><div className="nav-actions"><Link href="/account" className="account-link" aria-label="Customer account"><svg width="18" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.2" aria-hidden="true"><circle cx="12" cy="7" r="3.5"/><path d="M4 22v-3a8 8 0 0 1 16 0v3"/></svg><span>Account</span></Link><Link href="/cart" className="bag-link" aria-label={`Shopping bag, ${count} items`}><span className="cart-icon"/><span>Bag ({count})</span></Link></div></nav>{menuOpen&&<nav id="mobile-menu" className="mobile-menu" aria-label="Mobile navigation">{[...links,{label:"My account",href:"/account"},{label:"Contact",href:"/contact"}].map(l=><Link key={l.label} href={l.href} onClick={()=>setMenuOpen(false)}>{l.label}<span><ArrowIcon /></span></Link>)}</nav>}</header>}

