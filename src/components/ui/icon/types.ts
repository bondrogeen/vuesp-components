export interface IVIconLogoProps {
	mono?: boolean;
}

export interface IVIconLogoMiniProps {
	mono?: boolean;
}

export interface IIconData {
	body: string;
	viewBox: string;
	mode?: 'fill' | 'stroke';
	strokeWidth?: number;
	strokeLinecap?: 'butt' | 'round' | 'square';
	strokeLinejoin?: 'round' | 'bevel' | 'miter' | 'inherit';
	strokeMiterlimit?: number;
}
