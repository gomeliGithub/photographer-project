'use client';

import { useRouter } from "next/navigation";
import { type Dispatch, RefObject, type SetStateAction, SyntheticEvent, useContext, useEffect, useRef, useState } from "react";
import { Container, Nav, Navbar, NavDropdown, NavLink } from "react-bootstrap";
import { type JSX } from "react/jsx-runtime";

import { IBodyContext, IClientLocale, INavbarState } from "@photographer-project/types";

import { BodyContext } from "@/app/contexts/BodyContext";

import { environment } from "@/app/environment";

export default function NavElement (): JSX.Element {
    const router = useRouter();

    const navbar: RefObject<null | HTMLElement> = useRef(null);
    const adminPanelDropdown: RefObject<null | HTMLDivElement> = useRef(null);
    const clientMenuDropdown: RefObject<null | HTMLDivElement> = useRef(null);
    const localesDropdown: RefObject<null | HTMLDivElement> = useRef(null);

    const bodyContext: IBodyContext = useContext(BodyContext);

    const [ navLinkDropdowns, setNavLinkDropdowns ] = useState<{[key: string]: boolean}>({});

    const locales: IClientLocale[] = environment.locales;

    function menuMoveListener (e: SyntheticEvent, isOpen: boolean, hoveredDropdownId?: string): void {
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
        if ( bodyContext.isHomePage ) router.push('/');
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
            bodyContext.modal.setData(prevState => ({
                ...prevState,
                isOpen: true,
                props: {
                    title: 'Add Translation',
                    type: 'error'
                }
            }));
        }
    }

    const setNavbarStateRef: RefObject<Dispatch<SetStateAction<INavbarState>> | null> = useRef(bodyContext.navbar.setState);
    useEffect(() => {
        setNavbarStateRef.current = bodyContext.navbar.setState;
    }, [ bodyContext.navbar.setState ]);

    useEffect(() => {
        setNavbarStateRef.current!(prevState => ({ ...prevState, element: navbar.current }));

        if ( adminPanelDropdown.current && clientMenuDropdown.current && localesDropdown.current ) {
            setNavLinkDropdowns({
                [adminPanelDropdown.current.id]: false,
                [clientMenuDropdown.current.id]: false,
                [localesDropdown.current.id]: false
            });
        }
    }, []);

    return (
        <Navbar className={ `w-100 fixed-top ${ bodyContext.navbar.state!.animationState === 'scrolled' ? 'scrolled bgGradient' : 'static' }` }
            expand="lg"
            style={{ backgroundColor: 'transparent' }} id="targetRed" 
            ref={ navbar }
            expanded={ bodyContext.navbar.state!.isCollapsed === false }
            onMouseLeave={ e => menuMoveListener(e, false) }
            onToggle={ bodyContext.navbar.togglerListener }
        >
            <Container>
                <Navbar.Toggle aria-controls="navbarDropdown" id="navbarTogglerButton">
                    <span className='icon-bar top-bar d-block mb-1 border-1'></span>
                    <span className='icon-bar middle-bar d-block mb-1 border-1'></span>
                    <span className='icon-bar bottom-bar d-block border-1'></span>
                </Navbar.Toggle>
                <Navbar.Collapse id="navbarDropdown">
                    <Nav className='flex-grow-1 justify-content-evenly align-content-center flex-wrap w-100 font-family-caveat-brush-regular'>
                        <NavLink href="/" className={ `nav-link ${ bodyContext.navbar.state!.animationState === 'static' && bodyContext.isHomePage ? 'text-white' : '' }` }>
                            <span className='fs-5'>
                                <i className='bi bi-house'></i>
                            </span>
                            Add Translation
                        </NavLink>
                        <button className={ `nav-link ${ bodyContext.navbar.state!.animationState === 'static' && bodyContext.isHomePage ? 'text-white' : '' }` }>
                            <span className='fs-5'>
                                <i className='bi bi-house-fill'></i>
                            </span>
                            Add Translation
                        </button>
                        <button className={ `nav-link ${ bodyContext.navbar.state!.animationState === 'static' && bodyContext.isHomePage ? 'text-white' : '' }` }
                            onClick={ () => goToTargetAnchor('portfolio_header') }
                        >
                            <span className='fs-5'>
                                <i className='bi bi-house-fill'></i>
                            </span>
                            Add Translation
                        </button>
                        <NavLink href="/prices" className={ `nav-link ${ bodyContext.navbar.state!.animationState === 'static' && bodyContext.isHomePage ? 'text-white' : '' }` }>
                            <span className='fs-5'>
                                <i className='bi bi-shop-window'></i>
                            </span>
                            Add Translation
                        </NavLink>
                        <NavLink href="/about" className={ `nav-link ${ bodyContext.navbar.state!.animationState === 'static' && bodyContext.isHomePage ? 'text-white' : '' }` }>
                            <span className='fs-5'>
                                <i className='bi bi-info-square'></i>
                            </span>
                            Add Translation
                        </NavLink>
                        {
                            bodyContext.activeClientData.data && bodyContext.activeClientData.data.type === 'admin'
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
                                            className={`${ bodyContext.navbar.state!.animationState === 'static' && bodyContext.isHomePage ? 'text-white' : '' }`}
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
                                    className={ `${ bodyContext.navbar.state!.animationState === 'static' && bodyContext.isHomePage ? 'text-white' : '' }` }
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
                                    !bodyContext.activeClientData.data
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

                                    <NavDropdown.Item as="button" type="button" onClick={ signOut }>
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
                                !bodyContext.activeClientData.loading
                                ?

                                    bodyContext.activeClientData.data
                                    ?

                                    <>
                                        <span className='fw-bold'>
                                            { bodyContext.activeClientData.data.login }
                                        </span>
                                        <small className={`d-block text-nowrap ${ bodyContext.navbar.state!.animationState === 'static' && bodyContext.isHomePage ? 'text-white' : '' }`}>
                                            { bodyContext.activeClientData.data.fullName }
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
                                        className={ `${ bodyContext.navbar.state!.animationState === 'static' ? 'text-info' : '' }` }
                                        onMouseEnter={ e => menuMoveListener(e, true, localesDropdown.current!.id) }
                                    >
                                        { bodyContext.activeClientData.data ? bodyContext.activeClientData.data.locale : environment.defaultLocale }
                                        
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