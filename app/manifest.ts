import type {MetadataRoute} from 'next'
export default function manifest():MetadataRoute.Manifest{
  return {name:'GATETrack',short_name:'GATETrack',description:'Your GATE preparation companion',start_url:'/',display:'standalone',background_color:'#05060f',theme_color:'#05060f',
    icons:[{src:'/icon-192.png',sizes:'192x192',type:'image/png',purpose:'any'},{src:'/icon-512.png',sizes:'512x512',type:'image/png',purpose:'any'},{src:'/icon-512.png',sizes:'512x512',type:'image/png',purpose:'maskable'}]}
}
