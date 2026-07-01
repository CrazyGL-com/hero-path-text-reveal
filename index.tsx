import * as React from 'react';
import CrazyGLWrapper, {
	loadGoogleFont,
	useHeroReady,
	type HeroComponentProps,
} from '@crazygl/core';
import metadata from './metadata.json';
import './style.css';

const WEIGHT_NAMES: Record<string, string> = {
	'100': '100', '200': '200', '300': '300', '400': '400', '500': '500',
	'600': '600', '700': '700', '800': '800', '900': '900',
};

type Dir = 'top' | 'bottom' | 'left' | 'right' | 'center';
type Trigger = 'load' | 'loop';

interface PtrProps extends HeroComponentProps {
	text?: string;
	trigger?: Trigger;
	direction?: Dir;
	duration?: number;
	staggerDelay?: number;
	loopInterval?: number;
	textColor?: string;
	textAlign?: 'left' | 'center' | 'right';
	fontSize?: number;
	lineHeight?: number;
	letterSpacing?: number;
	headingFontFamily?: string;
	headingFontWeight?: string | number;
	transparentBackground?: boolean;
	bgColor?: string;
}

function PathTextRevealHero(props: PtrProps) {
	const {
		reducedMotion,
		text = 'Transform your content\ninto premium narrative\nwith a single line.',
		trigger = 'loop',
		direction = 'bottom',
		duration = 0.8,
		staggerDelay = 0.15,
		loopInterval = 6,
		textColor = '#0c0c10',
		textAlign = 'center',
		fontSize = 76,
		lineHeight = 1.1,
		letterSpacing = -0.01,
		headingFontFamily = 'Inter',
		headingFontWeight = '700',
		transparentBackground = false,
		bgColor = '#f4ede0',
	} = props;

	const weight = WEIGHT_NAMES[String(headingFontWeight)] ?? '700';
	useHeroReady(props);
	React.useEffect(() => {
		if (!headingFontFamily || headingFontFamily === 'Inherit') return;
		try {
			loadGoogleFont(headingFontFamily, {
				weights: ['400', '500', '600', '700', '800', '900'],
			});
		} catch { /* non-fatal */ }
	}, [headingFontFamily]);

	const lines = React.useMemo(
		() => String(text || '').replace(/\r/g, '').split('\n').filter((l) => l.length > 0),
		[text],
	);

	// CSS-animation modes (load / loop) re-mount the line wrappers when
	// `playKey` increments. Scroll mode mutates the clip-path each frame
	// instead, so playKey stays at 0 to avoid spurious remounts.
	const [playKey, setPlayKey] = React.useState(0);

	React.useEffect(() => {
		if (reducedMotion) return;
		if (trigger !== 'load' && trigger !== 'loop') return;
		const id = setTimeout(() => setPlayKey((k) => k + 1), 80);
		return () => clearTimeout(id);
	}, [reducedMotion, trigger]);

	React.useEffect(() => {
		if (reducedMotion) return;
		if (trigger !== 'loop') return;
		const ms = Math.max(500, (Number(loopInterval) || 6) * 1000);
		const id = setInterval(() => setPlayKey((k) => k + 1), ms);
		return () => clearInterval(id);
	}, [trigger, loopInterval, reducedMotion]);

	const dur = Math.max(0.1, Number(duration) || 0.8);
	const stag = Math.max(0, Number(staggerDelay) || 0);

	const fallbackFontStack = 'system-ui, -apple-system, "Segoe UI", Roboto, sans-serif';
	const resolvedFontStack =
		headingFontFamily && headingFontFamily !== 'Inherit'
			? `"${headingFontFamily}", ${fallbackFontStack}`
			: `var(--crazygl-font-heading, inherit), ${fallbackFontStack}`;

	const baseHeading: React.CSSProperties = {
		fontFamily: resolvedFontStack,
		fontSize: `${Math.max(14, Number(fontSize) || 76)}px`,
		fontWeight: weight,
		lineHeight: Number(lineHeight) || 1.1,
		letterSpacing: `${Number(letterSpacing) || 0}em`,
		textAlign,
		color: textColor,
		margin: 0,
		whiteSpace: 'pre-wrap',
		overflowWrap: 'break-word' as React.CSSProperties['overflowWrap'],
	};

	return (
		<>
			<crazygl-stage style={{ background: transparentBackground ? 'transparent' : bgColor }} />
			<crazygl-content>
				<div className="crazygl-ptr-content" style={{ textAlign }}>
					<crazygl-heading class="crazygl-ptr-heading" role="heading" aria-level={1} style={baseHeading}>
						{lines.map((ln, i) => {
							const delay = i * stag;
							const animName = `crazygl-ptr-${direction}`;
							return (
								<div
									key={`l-${i}-${playKey}`}
									className={`crazygl-ptr-line crazygl-ptr-line-${direction}`}
									style={{
										display: 'block',
										animation: reducedMotion
											? 'none'
											: `${animName} ${dur}s cubic-bezier(0.2, 0.65, 0.3, 0.9) ${delay}s both`,
									}}
								>
									{ln}
								</div>
							);
						})}
					</crazygl-heading>
				</div>
			</crazygl-content>
		</>
	);
}

export default function PathTextReveal(props: any) {
	return <CrazyGLWrapper hero={PathTextRevealHero} metadata={metadata as any} {...props} />;
}

export { metadata };
