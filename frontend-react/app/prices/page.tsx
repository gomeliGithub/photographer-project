import { type JSX } from 'react/jsx-runtime';

import OrderButtonContainer from '@/app/prices/components/client/OrderButtonContainer';
import NavComponent from '@/app/prices/components/client/TabComponent';
import PricesProvider from '@/app/prices/components/client/PricesProvider';
import SendOrderForm from '@/app/prices/components/client/SendOrderForm';

export default function Prices (): JSX.Element {
    return (
        <div className='d-flex flex-column justify-content-center align-items-center h-100 w-100'>
            <PricesProvider>
                <div className='d-flex flex-column align-items-center overflow-y-auto w-75' id='pricesContainer'>
                    <NavComponent />
                </div>
                <OrderButtonContainer />
                <SendOrderForm />
            </PricesProvider>
        </div>
    );
}