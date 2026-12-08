import { fireEvent, screen } from "@testing-library/react";

import { render } from "./test-utils";

import NavElement from "../NavElement";

describe('NavElement', () => {
    it('Correct display current locale from context data', () => {
        render(<NavElement />);
    
        screen.getAllByText('ru').forEach(el => expect(el).toBeInTheDocument());
    });

    it('Correct display locales list from environment', () => {
        const { container } = render(<NavElement />);

        const localeDropdownToggle: HTMLAnchorElement = container.querySelector('#localeChangeMenuButton')!;

        fireEvent.click(localeDropdownToggle);
        
        screen.getAllByText('ru (Русский)').forEach(el => expect(el).toBeInTheDocument());
        screen.getAllByText('en (English)').forEach(el => expect(el).toBeInTheDocument());
    });
});