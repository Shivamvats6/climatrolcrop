import React from 'react';
import parse from 'html-react-parser';

/**
 * Migration boundary: the Phase 8 view definitions are reused so the
 * premium markup and CSS match the approved preview. The parser yields real
 * React elements, not dangerouslySetInnerHTML. Legacy interactive leaf regions
 * still use targeted DOM updates; the keyed React root recreates them on route
 * changes so the old behavior remains compatible.
 */
export function View({html}) { return <>{parse(html || '')}</>; }
export function Header({html}) {return <View html={html}/>;}
export function Footer({html}) {return <View html={html}/>;}
export function HomePage({html}) {return <View html={html}/>;}
export function ProductsPage({html}) {return <View html={html}/>;}
export function ProductDetailPage({html}) {return <View html={html}/>;}
export function BlogPage({html}) {return <View html={html}/>;}
export function ArticlePage({html}) {return <View html={html}/>;}
export function CareersPage({html}) {return <View html={html}/>;}
export function GalleryPage({html}) {return <View html={html}/>;}
export function CorporatePage({html}) {return <View html={html}/>;}
export function AdminDashboard({html}) {return <View html={html}/>;}
const routes={home:HomePage,products:ProductsPage,product:ProductDetailPage,blog:BlogPage,article:ArticlePage,career:CareersPage,careers:CareersPage,gallery:GalleryPage};
export function PublicSite({route,header,main,footer}){
 const RoutePage=routes[route.split('/')[1]||'home']||CorporatePage;
 return <><Header html={header}/><RoutePage html={main}/><Footer html={footer}/></>;
}
