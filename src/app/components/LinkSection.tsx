// import { useState } from "react";
// import { Button } from "@/app/components/ui/button";
// import { Input } from "@/app/components/ui/input";
// import { Switch } from "@/app/components/ui/switch";
// import { Trash2, Pencil, Check, ExternalLink, Instagram, Facebook, Linkedin, Phone, Mail, Globe } from "lucide-react";
// import { LinkItem } from "@/types/index.";

// // Mapping Icon berdasarkan Platform
// const getIcon = (platform: string) => {
//   switch (platform.toLowerCase()) {
//     case "instagram": return <Instagram className="w-5 h-5 text-pink-600" />;
//     case "facebook": return <Facebook className="w-5 h-5 text-blue-600" />;
//     case "linkedin": return <Linkedin className="w-5 h-5 text-blue-700" />;
//     case "phone": return <Phone className="w-5 h-5 text-green-600" />;
//     case "email": return <Mail className="w-5 h-5 text-red-500" />;
//     default: return <Globe className="w-5 h-5 text-gray-500" />;
//   }
// };

// interface LinkSectionProps {
//   title: string;
//   description: string;
//   links: LinkItem[];
//   category: "social" | "custom" | "contact";
//   onAdd: (category: string, platform: string) => void;
//   onUpdate: (id: number, data: Partial<LinkItem>) => void;
//   onDelete: (id: number) => void;
// }

// export function LinkSection({ title, description, links, category, onAdd, onUpdate, onDelete }: LinkSectionProps) {
//   const [editingId, setEditingId] = useState<number | null>(null);
//   const [editForm, setEditForm] = useState({ title: "", url: "" });

//   const startEdit = (link: LinkItem) => {
//     setEditingId(link.ID);
//     setEditForm({ title: link.title, url: link.url });
//   };

//   const saveEdit = (id: number) => {
//     onUpdate(id, editForm);
//     setEditingId(null);
//   };

//   // Helper untuk tombol Add (Simulasi dropdown sederhana)
//   const handleAddClick = () => {
//     let platform = "web";
//     if (category === "social") platform = prompt("Platform (instagram/facebook/linkedin):") || "web";
//     if (category === "contact") platform = prompt("Type (phone/email):") || "phone";
    
//     if(platform) onAdd(category, platform.toLowerCase());
//   };

//   return (
//     <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm mb-6">
//       <div className="flex justify-between items-center mb-4">
//         <div>
//           <h3 className="text-lg font-semibold flex items-center gap-2">
//              {category === 'contact' && <Phone className="w-5 h-5"/>}
//              {category === 'social' && <ExternalLink className="w-5 h-5"/>}
//              {category === 'custom' && <Globe className="w-5 h-5"/>}
//              {title}
//           </h3>
//           <p className="text-sm text-gray-500">{description}</p>
//         </div>
//         <Button size="sm" onClick={handleAddClick} className="bg-blue-600 text-white hover:bg-blue-700">
//           + Add {category === 'contact' ? 'Contact' : category === 'social' ? 'Social' : 'Link'}
//         </Button>
//       </div>

//       <div className="space-y-3">
//         {links.length === 0 && <p className="text-sm text-gray-400 italic">No items yet.</p>}
        
//         {links.map((link) => (
//           <div key={link.ID} className="flex items-center gap-4 p-4 border rounded-xl bg-gray-50">
//             <div className="bg-white p-2 rounded-lg shadow-sm border">
//               {getIcon(link.platform)}
//             </div>

//             <div className="flex-1">
//               {editingId === link.ID ? (
//                 <div className="space-y-2">
//                   <Input 
//                     value={editForm.title} 
//                     onChange={(e) => setEditForm({...editForm, title: e.target.value})}
//                     className="h-8 text-sm"
//                     placeholder="Title"
//                   />
//                   <Input 
//                     value={editForm.url} 
//                     onChange={(e) => setEditForm({...editForm, url: e.target.value})}
//                     className="h-8 text-sm"
//                     placeholder="URL / Phone"
//                   />
//                 </div>
//               ) : (
//                 <div>
//                   <p className="font-medium text-gray-900">{link.title}</p>
//                   <p className="text-xs text-gray-500 truncate max-w-[200px]">{link.url}</p>
//                 </div>
//               )}
//             </div>

//             <div className="flex items-center gap-2">
//                {/* Toggle Switch */}
//               <Switch 
//                 checked={link.is_active} 
//                 onCheckedChange={(checked) => onUpdate(link.ID, { is_active: checked })}
//               />
              
//               {/* Edit / Save Button */}
//               {editingId === link.ID ? (
//                 <Button size="icon" variant="ghost" onClick={() => saveEdit(link.ID)}>
//                   <Check className="w-4 h-4 text-green-600" />
//                 </Button>
//               ) : (
//                 <Button size="icon" variant="ghost" onClick={() => startEdit(link)}>
//                   <Pencil className="w-4 h-4 text-gray-400" />
//                 </Button>
//               )}

//               {/* Delete Button */}
//               <Button size="icon" variant="ghost" onClick={() => onDelete(link.ID)}>
//                 <Trash2 className="w-4 h-4 text-red-400 hover:text-red-600" />
//               </Button>
//             </div>
//           </div>
//         ))}
//       </div>
//     </div>
//   );
// }
