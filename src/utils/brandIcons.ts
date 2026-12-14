import type { IconType } from 'react-icons'
import {
  FaBehance,
  FaEnvelope,
  FaFacebookF,
  FaFileExcel,
  FaFilePowerpoint,
  FaFileWord,
  FaInstagram,
  FaLink,
  FaLinkedinIn,
  FaPhone,
  FaTiktok,
  FaVimeoV,
  FaWhatsapp,
  FaXTwitter,
  FaYoutube,
} from 'react-icons/fa6'
import { SiBlender, SiDavinciresolve, SiProtools } from 'react-icons/si'
import {
  TbBrandAdobeAfterEffect,
  TbBrandAdobeIllustrator,
  TbBrandAdobePhotoshop,
  TbBrandAdobePremiere,
  TbBrandFigma,
} from 'react-icons/tb'
import type { ContactContent, ToolSymbol } from '../types/content'

/** Iconos de React Icons para los tiquetes; también alimentan el editor. */
export const toolIcons: Record<
  ToolSymbol,
  { label: string; Icon: IconType }
> = {
  davinciResolve: { label: 'DaVinci Resolve', Icon: SiDavinciresolve },
  premierePro: { label: 'Adobe Premiere Pro', Icon: TbBrandAdobePremiere },
  proTools: { label: 'Pro Tools', Icon: SiProtools },
  word: { label: 'Microsoft Word', Icon: FaFileWord },
  excel: { label: 'Microsoft Excel', Icon: FaFileExcel },
  powerpoint: { label: 'Microsoft PowerPoint', Icon: FaFilePowerpoint },
  photoshop: { label: 'Adobe Photoshop', Icon: TbBrandAdobePhotoshop },
  illustrator: { label: 'Adobe Illustrator', Icon: TbBrandAdobeIllustrator },
  afterEffects: { label: 'Adobe After Effects', Icon: TbBrandAdobeAfterEffect },
  figma: { label: 'Figma', Icon: TbBrandFigma },
  blender: { label: 'Blender', Icon: SiBlender },
}

export const socialIcons: Record<string, { label: string; Icon: IconType }> = {
  instagram: { label: 'Instagram', Icon: FaInstagram },
  linkedin: { label: 'LinkedIn', Icon: FaLinkedinIn },
  behance: { label: 'Behance', Icon: FaBehance },
  email: { label: 'Correo', Icon: FaEnvelope },
  phone: { label: 'Teléfono', Icon: FaPhone },
  whatsapp: { label: 'WhatsApp', Icon: FaWhatsapp },
  youtube: { label: 'YouTube', Icon: FaYoutube },
  vimeo: { label: 'Vimeo', Icon: FaVimeoV },
  tiktok: { label: 'TikTok', Icon: FaTiktok },
  facebook: { label: 'Facebook', Icon: FaFacebookF },
  x: { label: 'X (Twitter)', Icon: FaXTwitter },
  link: { label: 'Enlace genérico', Icon: FaLink },
}

export function getSocialIcon(item: ContactContent['items'][number]): IconType {
  const chosen = socialIcons[item.network || item.id]
  if (chosen) return chosen.Icon
  if (item.href.startsWith('mailto:')) return FaEnvelope
  if (item.href.startsWith('tel:')) return FaPhone
  return FaLink
}
