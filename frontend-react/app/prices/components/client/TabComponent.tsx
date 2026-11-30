'use client';

import { useContext } from "react";
import { type JSX } from "react/jsx-runtime";
import { Nav, Tab } from "react-bootstrap";

import { PricesContext } from "@/app/prices/contexts/PricesContext";

import { Image_photography_types, IPricesContext } from "@photographer-project/types";

import styles from "@/app/prices/prices.module.css";

export default function TabComponent (): JSX.Element {
    const pricesContext: IPricesContext = useContext(PricesContext);

    function navSelectListener (eventKey: string | null) {
        pricesContext.selectedPhotographyType.setValue!(eventKey as Image_photography_types);
    }

    return (
        <Tab.Container
            defaultActiveKey='individual'
            onSelect={ navSelectListener }
            unmountOnExit={ false }
        >
            <Nav variant="pills" fill className={ `h3 w-100 ${ styles.navPillsOverride }` } style={ { height: '20%' } }>
                <Nav.Item className={ styles.navItemOverride }>
                    <Nav.Link eventKey='individual' className='h-100 d-flex align-items-center justify-content-center'>
                        Add Translation
                    </Nav.Link>
                </Nav.Item>
                <Nav.Item className={ styles.navItemOverride }>
                    <Nav.Link eventKey='children' className='h-100 d-flex align-items-center justify-content-center'>
                        Add Translation
                    </Nav.Link>
                </Nav.Item>
                <Nav.Item className={ styles.navItemOverride }>
                    <Nav.Link eventKey='wedding' className='h-100 d-flex align-items-center justify-content-center'>
                        Add Translation
                    </Nav.Link>
                </Nav.Item>
                <Nav.Item className={ styles.navItemOverride }>
                    <Nav.Link eventKey='family' className='h-100 d-flex align-items-center justify-content-center'>
                        Add Translation
                    </Nav.Link>
                </Nav.Item>
            </Nav>
            <Tab.Content className={ `d-flex flex-row align-items-center ${ styles.tabContentOverride }` } style={ { height: '80%' } }>
                <Tab.Pane eventKey='individual' className={ styles.tabPaneOverride }>
                    <div className={ `mt-3 text-center ${ styles.tapPaneTitleContainer }` }>
                        <h3 className='user-select-none'>
                            Add Translation
                        </h3>
                    </div>
                    <div className='flex-grow-1 d-flex flex-column justify-content-center'>
                        <p className='fs-3 user-select-none'>
                            <i className='bi bi-check2-square'></i> Add Translation
                        </p>
                        <p className='fs-3 user-select-none'>
                            <i className='bi bi-check2-square'></i> Add Translation
                        </p>
                        <p className='fs-3 user-select-none'>
                            <i className='bi bi-check2-square'></i> Add Translation
                        </p>
                        <p className='fs-3 user-select-none'>
                            <i className='bi bi-check2-square'></i> Add Translation
                        </p>
                    </div>
                    <div className='text-center'>
                        <h3 className='user-select-none'>
                            Add Translation
                        </h3>
                    </div>
                </Tab.Pane>
                <Tab.Pane eventKey='children' className={ styles.tabPaneOverride }>
                    <div className={ `mt-3 text-center ${ styles.tapPaneTitleContainer }` }>
                        <h3 className='user-select-none'>
                            Add Translation
                        </h3>
                    </div>
                    <div className='flex-grow-1 d-flex flex-column justify-content-center'>
                        <p className='fs-3 user-select-none'>
                            <i className='bi bi-check2-square'></i> Add Translation
                        </p>
                        <p className='fs-3 user-select-none'>
                            <i className='bi bi-check2-square'></i> Add Translation
                        </p>
                        <p className='fs-3 user-select-none'>
                            <i className='bi bi-check2-square'></i> Add Translation
                        </p>
                        <p className='fs-3 user-select-none'>
                            <i className='bi bi-check2-square'></i> Add Translation
                        </p>
                    </div>
                    <div className='text-center'>
                        <h3 className='user-select-none'>
                            Add Translation
                        </h3>
                    </div>
                </Tab.Pane>
                <Tab.Pane eventKey='wedding' className={ `${ styles.multiplePackagesBlock } ${ styles.tabPaneOverride }` }>
                    <div className='d-flex flex-column justify-content-start align-items-center'>
                        <div className={ `mt-3 text-center ${ styles.tapPaneTitleContainer }` }>
                            <h3 className='user-select-none'>
                                Add Translation
                            </h3>
                        </div>
                        <div className='flex-grow-1 d-flex flex-column justify-content-center'>
                            <p className='fs-3 user-select-none'>
                                <i className='bi bi-check2-square'></i> Add Translation
                            </p>
                            <p className='fs-3 user-select-none'>
                                <i className='bi bi-check2-square'></i> Add Translation
                            </p>
                            <p className='fs-3 user-select-none'>
                                <i className='bi bi-check2-square'></i> Add Translation
                            </p>
                            <p className='fs-3 user-select-none'>
                                <i className='bi bi-check2-square'></i> Add Translation
                            </p>
                            <p className='fs-3 user-select-none'>
                                <i className='bi bi-check2-square'></i> Add Translation
                            </p>
                        </div>
                        <div className='text-center'>
                            <h3 className='user-select-none'>
                                Add Translation
                            </h3>
                        </div>
                    </div>
                    <div className={ `vr mx-5 ${ styles.vrOverride }` } style={ { width: '3px' } }></div>
                    <div className='d-flex flex-column justify-content-start align-items-center'>
                        <div className='text-center'>
                            <h3 className='user-select-none'>
                                Add Translation
                            </h3>
                        </div>
                        <div className='flex-grow-1 d-flex flex-column justify-content-center'>
                            <p className='fs-3 user-select-none'>
                                <i className='bi bi-check2-square'></i> Add Translation
                            </p>
                            <p className='fs-3 user-select-none'>
                                <i className='bi bi-check2-square'></i> Add Translation
                            </p>
                            <p className='fs-3 user-select-none'>
                                <i className='bi bi-check2-square'></i> Add Translation
                            </p>
                            <p className='fs-3 user-select-none'>
                                <i className='bi bi-check2-square'></i> Add Translation
                            </p>
                            <p className='fs-3 user-select-none'>
                                <i className='bi bi-check2-square'></i> Add Translation
                            </p>
                        </div>
                        <div className='text-center'>
                            <h3 className='user-select-none'>
                                Add Translation
                            </h3>
                        </div>
                    </div>
                </Tab.Pane>
                <Tab.Pane eventKey='family' className={ `${ styles.multiplePackagesBlock } ${ styles.tabPaneOverride }` }>
                    <div className='d-flex flex-column justify-content-start align-items-center'>
                        <div className={ `mt-3 text-center ${ styles.tapPaneTitleContainer }` }>
                            <h3 className='user-select-none'>
                                Add Translation
                            </h3>
                        </div>
                        <div className='flex-grow-1 d-flex flex-column justify-content-center'>
                            <p className='fs-3 user-select-none'>
                                <i className='bi bi-check2-square'></i> Add Translation
                            </p>
                            <p className='fs-3 user-select-none'>
                                <i className='bi bi-check2-square'></i> Add Translation
                            </p>
                            <p className='fs-3 user-select-none'>
                                <i className='bi bi-check2-square'></i> Add Translation
                            </p>
                            <p className='fs-3 user-select-none'>
                                <i className='bi bi-check2-square'></i> Add Translation
                            </p>
                        </div>
                        <div className='text-center'>
                            <h3 className='user-select-none'>
                                Add Translation
                            </h3>
                        </div>
                    </div>
                    <div className={ `vr mx-5 ${ styles.vrOverride }` } style={ { width: '3px' } }></div>
                    <div className='d-flex flex-column justify-content-start align-items-center'>
                        <div className='text-center'>
                            <h3 className='user-select-none'>
                                Add Translation
                            </h3>
                        </div>
                        <div className='flex-grow-1 d-flex flex-column justify-content-center'>
                            <p className='fs-3 user-select-none'>
                                <i className='bi bi-check2-square'></i> Add Translation
                            </p>
                            <p className='fs-3 user-select-none'>
                                <i className='bi bi-check2-square'></i> Add Translation
                            </p>
                            <p className='fs-3 user-select-none'>
                                <i className='bi bi-check2-square'></i> Add Translation
                            </p>
                            <p className='fs-3 user-select-none'>
                                <i className='bi bi-check2-square'></i> Add Translation
                            </p>
                        </div>
                        <div className='text-center'>
                            <h3 className='user-select-none'>
                                Add Translation
                            </h3>
                        </div>
                    </div>
                </Tab.Pane>
            </Tab.Content>
        </Tab.Container>
    );
}