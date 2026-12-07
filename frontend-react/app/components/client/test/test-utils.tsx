import { type ReactElement } from "react"
import { render, type RenderOptions } from "@testing-library/react"

import Footer from "../../server/Footer"
import Header from "../../server/Header"
import BodyProvider from "../FooterClient"
import BootstrapClient from "../BootstrapClient"
import GlobalModal from "../modal/GlobalModal"

const AllTheProviders = ({ children }: { children: React.ReactNode }) => {
  return (
        <>
            <BodyProvider>
                <Header />
                <div className="overflow-x-hidden overflow-y-scroll w-100 h-100 flex-grow-1" id="main-container">
                    { children }
                </div>
                <GlobalModal />
                <Footer />
            </BodyProvider>
            <BootstrapClient />
        </>
    )
}

const customRender = (
    ui: ReactElement,
    options?: Omit<RenderOptions, 'wrapper'>
) => render(ui, { wrapper: AllTheProviders, ...options })

export * from '@testing-library/react'
export { customRender as render }