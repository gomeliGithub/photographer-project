import type { JSX } from "react";

export default function Footer (): JSX.Element {
    return (
       <footer className='flex-grow-0 flex-shrink-1 bottom-0 position-absolute w-100 text-center text-white' style={{ backgroundColor: '#f1f1f1' }}>
            <div className="container">
                <section className="">
                    <a className="btn btn-link btn-floating btn-lg text-dark m-1" href="https://www.instagram.com/burtseva__maria" role="button">
                        <i className="bi bi-instagram"></i>
                    </a>
                </section>
            </div>
            <div className="text-center text-dark p-3 rounded" style={ { backgroundColor: 'rgba(0, 0, 0, 0.2)' } }>
                © 2026 Copyright: -. <span className="text-danger">Work In Progress...</span>
            </div>
        </footer>
    )
}