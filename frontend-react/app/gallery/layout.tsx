export default async function GalleryLayout ({ children }: LayoutProps<"/gallery">) {
    return (
        <div>
            <div className='mt-5 p-3 font-family-dancing-script-bold'>
                <h1 className='display-4 user-select-none'>
                    Add Translation
                </h1>
            </div>
            { children }
        </div>
    );
}