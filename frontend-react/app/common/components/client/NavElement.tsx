'use client';

import { useRouter } from "next/navigation";
import { useEffect, useEffectEvent, useRef, useState } from "react";
import type { RefObject, SyntheticEvent } from "react";
import { Container, Nav, Navbar, NavDropdown, NavLink } from "react-bootstrap";
import type { JSX } from "react/jsx-runtime";

import { useStoreSelectors } from "@/app/common/hooks/useStoreSelectors";
import { useStoreActions } from "@/app/common/hooks/useStoreActions";

import type { IClientBrowser, IClientLocale } from "@photographer-project/types";

import { environment } from "@/app/environment";

export default function NavElement (): JSX.Element {
    const router = useRouter();

    const navbar: RefObject<null | HTMLElement> = useRef(null);
    const adminPanelDropdown: RefObject<null | HTMLDivElement> = useRef(null);
    const clientMenuDropdown: RefObject<null | HTMLDivElement> = useRef(null);
    const localesDropdown: RefObject<null | HTMLDivElement> = useRef(null);

    const isHomePage: boolean = useStoreSelectors('common', 'isHome');
    const navbarAnimationState: 'static' | 'scrolled' = useStoreSelectors('navbar', 'animationState');
    const navbarIsCollapsed: boolean | undefined = useStoreSelectors('navbar', 'isCollapsed');
    const activeClientData: IClientBrowser | null = useStoreSelectors('activeClient', 'data');
    const activeClientDataIsLoading: boolean = useStoreSelectors('activeClient', 'isLoading');
    
    const { toggleCollapsedButton, fetchActiveClient, openModal } = useStoreActions();

    const [ navLinkDropdowns, setNavLinkDropdowns ] = useState<{[key: string]: boolean}>({});

    const locales: IClientLocale[] = environment.locales;

    function menuMoveListener (_: SyntheticEvent, isOpen: boolean, hoveredDropdownId?: string): void {
        if ( isOpen ) {
            closeAllNavLinkDropdowns();

            if ( hoveredDropdownId ) setNavLinkDropdowns(prevState => ({ ...prevState, [hoveredDropdownId]: true }));
        } else if ( hoveredDropdownId ) setNavLinkDropdowns(prevState => ({ ...prevState, [hoveredDropdownId]: false })); 
        else closeAllNavLinkDropdowns();
    }

    function handleNavLinkDropdownToggle (id: string, isOpen: boolean): void {
        setNavLinkDropdowns({ [id]: isOpen });
    }

    function closeAllNavLinkDropdowns (): void {
        setNavLinkDropdowns(Object.fromEntries(
            Object.keys(navLinkDropdowns).map(key => [ key, false ])
        ));
    }

    function goToTargetAnchor (targetId: string): void {
        if ( isHomePage ) router.push('/');
        else {
            if ( targetId ) {
                const targetAnchor: HTMLElement = document.getElementById(targetId) as HTMLElement;
                targetAnchor.scrollIntoView({ behavior: 'smooth' });
            } else {
                window.scrollTo({
                    top: 0,
                    left: 0,
                    behavior: 'smooth'
                });
            }
        }
    }

    async function signOut (): Promise<void> {
        try {
            const res: Response = await fetch(`${ environment.apiServerURL }/sign/out`, { method: 'PUT' });
            if ( res.status === 200 ) router.replace('/');
        } catch {
            openModal({ title: 'Add Translation', type: 'error' });
        }
    }

    const dispatchFetchActiveClientData = useEffectEvent(() => fetchActiveClient());

    useEffect(() => {
        void dispatchFetchActiveClientData();

        const navbarElement: HTMLElement | null = navbar.current;
        navbarElement?.classList.remove('sticky-top');
        navbarElement?.classList.add('fixed-top');

        if ( adminPanelDropdown.current && clientMenuDropdown.current && localesDropdown.current ) {
            setNavLinkDropdowns({
                [adminPanelDropdown.current.id]: false,
                [clientMenuDropdown.current.id]: false,
                [localesDropdown.current.id]: false
            });
        }

        return () => {
            navbarElement?.classList.remove('fixed-top');
            navbarElement?.classList.add('sticky-top');
        };
    }, []);

    return (
        <Navbar className={ `w-100 fixed-top ${ navbarAnimationState === 'scrolled' ? 'scrolled bgGradient' : 'static' }` }
            expand="lg"
            style={{ backgroundColor: 'transparent' }} id="targetRed" 
            ref={ navbar }
            expanded={ navbarIsCollapsed === false }
            onMouseLeave={ e => menuMoveListener(e, false) }
            onToggle={ expanded => toggleCollapsedButton(expanded) }
        >
            <Container>
                <Navbar.Toggle aria-controls="navbarDropdown" id="navbarTogglerButton">
                    <span className='icon-bar top-bar d-block mb-1 border-1'></span>
                    <span className='icon-bar middle-bar d-block mb-1 border-1'></span>
                    <span className='icon-bar bottom-bar d-block border-1'></span>
                </Navbar.Toggle>
                <Navbar.Collapse id="navbarDropdown">
                    <Nav className='flex-grow-1 justify-content-evenly align-content-center flex-wrap w-100 font-family-caveat-brush-regular'>
                        <NavLink href="/" className={ `nav-link ${ navbarAnimationState === 'static' && isHomePage ? 'text-white' : '' }` }>
                            <span className='fs-5'>
                                <i className='bi bi-house'></i>
                            </span>
                            Add Translation
                        </NavLink>
                        <button className={ `nav-link ${ navbarAnimationState === 'static' && isHomePage ? 'text-white' : '' }` }>
                            <span className='fs-5'>
                                <i className='bi bi-house-fill'></i>
                            </span>
                            Add Translation
                        </button>
                        <button className={ `nav-link ${ navbarAnimationState === 'static' && isHomePage ? 'text-white' : '' }` }
                            onClick={ () => goToTargetAnchor('portfolio_header') }
                        >
                            <span className='fs-5'>
                                <i className='bi bi-house-fill'></i>
                            </span>
                            Add Translation
                        </button>
                        <NavLink href="/prices" className={ `nav-link ${ navbarAnimationState === 'static' && isHomePage ? 'text-white' : '' }` }>
                            <span className='fs-5'>
                                <i className='bi bi-shop-window'></i>
                            </span>
                            Add Translation
                        </NavLink>
                        <NavLink href="/about" className={ `nav-link ${ navbarAnimationState === 'static' && isHomePage ? 'text-white' : '' }` }>
                            <span className='fs-5'>
                                <i className='bi bi-info-square'></i>
                            </span>
                            Add Translation
                        </NavLink>
                        {
                            activeClientData?.type === 'admin'
                            ?

                                <NavDropdown
                                    className='nav-item me-4'
                                    id="navLinkDropdown1"
                                    ref={ adminPanelDropdown }
                                    show={ navLinkDropdowns['navLinkDropdown1'] }
                                    onToggle={ isOpen => handleNavLinkDropdownToggle(adminPanelDropdown.current!.id, isOpen) }
                                    title={
                                        <span 
                                            id="adminPanelMenuButton"
                                            className={`${ navbarAnimationState === 'static' && isHomePage ? 'text-white' : '' }`}
                                            onMouseEnter={ e => menuMoveListener(e, true, adminPanelDropdown.current!.id) }
                                        >
                                            <span className='fs-5'>
                                                <i className='bi bi-menu-button-wide'></i>
                                            </span>
                                            Add Translation
                                        </span>
                                    }
                                >
                                    <div onMouseLeave={ e => menuMoveListener(e, false, adminPanelDropdown.current!.id) }>
                                        <NavDropdown.Item href="/adminPanel">
                                            <span className='fs-5'>
                                                <i className='bi bi-1-circle'></i>
                                            </span>
                                            Add Translation
                                        </NavDropdown.Item>
                                        <NavDropdown.Item href="/adminPanel/ordersControl">
                                            <span className='fs-5'>
                                                <i className='bi bi-2-circle'></i>
                                            </span>
                                            Add Translation
                                        </NavDropdown.Item>
                                        <NavDropdown.Item href="/adminPanel/discountsControl">
                                            <span className='fs-5'>
                                                <i className='bi bi-3-circle'></i>
                                            </span>
                                            Add Translation
                                        </NavDropdown.Item>
                                    </div>
                                </NavDropdown>

                            :

                            null
                        }
                        <NavDropdown
                            className='nav-item me-4'
                            id="navLinkDropdown2"
                            ref={ clientMenuDropdown }
                            show={ navLinkDropdowns['navLinkDropdown2'] }
                            onToggle={ isOpen => handleNavLinkDropdownToggle(clientMenuDropdown.current!.id, isOpen) }
                            title={
                                <span
                                    id="clientMenuButton"
                                    className={ `${ navbarAnimationState === 'static' && isHomePage ? 'text-white' : '' }` }
                                    onClick={ e => e.preventDefault() }
                                    onMouseEnter={ e => menuMoveListener(e, true, clientMenuDropdown.current!.id) }
                                >
                                    <span className='fs-5'>
                                        <i className='bi bi-menu-button-wide'></i>
                                    </span>{' '}
                                    Add Translation
                                </span>
                            }
                        >
                            <div onMouseLeave={ e => menuMoveListener(e, false, clientMenuDropdown.current!.id) }>
                                { 
                                    !activeClientData
                                    ?

                                    <>
                                        <NavDropdown.Item href="/sign/up">
                                            <span className='fs-5'>
                                                <i className='bi bi-person-add'></i>
                                            </span>
                                            Add Translation
                                        </NavDropdown.Item>
                                        <NavDropdown.Item href="/sign/in">
                                            <span className='fs-5'>
                                                <i className='bi bi-box-arrow-in-right'></i>
                                            </span>
                                            Add Translation
                                        </NavDropdown.Item>
                                    </>

                                    :

                                    <NavDropdown.Item as="button" type="button" onClick={ () => void signOut() }>
                                        <span className='fs-5'>
                                            <i className='bi bi-box-arrow-right'></i>
                                        </span>
                                        Add Translation
                                    </NavDropdown.Item>
                                }
                            </div>
                        </NavDropdown>
                        <div className='navbar-text flex-grow-0 user-select-none text-end font-family-caveat-brush-regular'>
                            {
                                !activeClientDataIsLoading
                                ?

                                    activeClientData
                                    ?

                                    <>
                                        <span className='fw-bold'>
                                            { activeClientData.login }
                                        </span>
                                        <small className={`d-block text-nowrap ${ navbarAnimationState === 'static' && isHomePage ? 'text-white' : '' }`}>
                                            { activeClientData.fullName }
                                        </small>
                                    </>

                                    :

                                    <span className='text-warning'>
                                        Add Translation
                                    </span>

                                :

                                <span>Загрузка данных пользователя...</span>
                            }
                        </div>
                        <div className='navbar-nav ms-2 me-3 text-end float-end font-family-caveat-brush-regular'>
                            <NavDropdown
                                className='ms-2 me-3 text-end float-end font-family-caveat-brush-regular'
                                id="navLinkDropdown3"
                                ref={ localesDropdown }
                                show={ navLinkDropdowns['navLinkDropdown3'] }
                                onToggle={ isOpen => handleNavLinkDropdownToggle(localesDropdown.current!.id, isOpen) }
                                title={
                                    <span
                                        id="localeChangeMenuButton"
                                        className={ `${ navbarAnimationState === 'static' ? 'text-info' : '' }` }
                                        onMouseEnter={ e => menuMoveListener(e, true, localesDropdown.current!.id) }
                                    >
                                        { activeClientData ? activeClientData.locale : environment.defaultLocale }
                                        
                                    </span>
                                }
                            >
                                <div onMouseLeave={ e => menuMoveListener(e, false, localesDropdown.current!.id) }>
                                    {
                                        locales.map(locale => (
                                            <NavDropdown.Item 
                                                key={ locale.code } 
                                                id={ locale.code } 
                                                as="button" 
                                                type="button"
                                            >
                                                { locale.code } ({ locale.title })
                                            </NavDropdown.Item>
                                        ))
                                    }
                                </div>
                            </NavDropdown>
                        </div>
                    </Nav>
                </Navbar.Collapse>
            </Container>
        </Navbar>
    );
}