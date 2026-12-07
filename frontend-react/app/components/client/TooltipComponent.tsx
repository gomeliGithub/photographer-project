'use client';

import type { JSX } from "react/jsx-runtime";
import { OverlayTrigger, Tooltip } from "react-bootstrap";
import type { OverlayInjectedProps } from "react-bootstrap/esm/Overlay";

import type { ITooltipProps } from "@photographer-project/types";

export default function TooltipComponent (tooltipProps: ITooltipProps): JSX.Element {
    const renderTooltip = ( props: OverlayInjectedProps ) => (
        <Tooltip className='custom-tooltip' id="button-tooltip" { ...props }>
            { tooltipProps.text }
        </Tooltip>
    );

    return (
        <OverlayTrigger
            placement={ tooltipProps.placement }
            delay={ { show: 250, hide: 400 } }
            overlay={ renderTooltip }
        >
            { tooltipProps.bodyElement }
        </OverlayTrigger>
    );
}