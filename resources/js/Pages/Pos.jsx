import { usePage, router } from "@inertiajs/react";
import { useEffect, useRef, useState } from "react";
import Flash from "../Components/Flash";
import CheckoutConfirmation from "../Components/CheckoutConfirmation";
import POSLeft from "../Components/PosLeft";
import POSRight from "../Components/PosRight";
import Layout from "./Layouts/Layout";

async function reserveCart(products) {
    const cookie = document.cookie
        .split("; ")
        .find((value) => value.startsWith("XSRF-TOKEN="));
    const xsrfToken = cookie
        ? decodeURIComponent(cookie.slice("XSRF-TOKEN=".length))
        : "";
    const response = await fetch("/cart/reserve", {
        method: "POST",
        headers: {
            Accept: "application/json",
            "Content-Type": "application/json",
            "X-XSRF-TOKEN": xsrfToken,
        },
        body: JSON.stringify({ products }),
    });
    const data = await response.json();

    if (!response.ok) {
        const error = new Error(data.message || "Could not reserve stock.");
        error.response = { data, status: response.status };
        throw error;
    }

    return data;
}

export default function Pos() {
    const {
        Products = [],
        Categories = [],
        filters = {},
        taxPercent = 0,
        flash,
    } = usePage().props;
    const [addtocart, setadd] = useState([]);
    const [liveProducts, setLiveProducts] = useState(Products);
    const [cartNotice, setCartNotice] = useState("");
    const [cartError, setCartError] = useState("");
    const [reservationPending, setReservationPending] = useState(false);
    const [confirmOpen, setConfirmOpen] = useState(false);
    const [processing, setProcessing] = useState(false);
    const [completedReceipt, setCompletedReceipt] = useState(null);
    const acceptedCart = useRef([]);
    const reservationQueue = useRef(Promise.resolve());
    const reservationSequence = useRef(0);
    const checkoutInFlight = useRef(false);
    const cartReservationKey = JSON.stringify(
        addtocart.map((item) => [Number(item.id), Number(item.order)]),
    );
    const subtotal = addtocart.reduce(
        (sum, item) => sum + Number(item.price) * item.order,
        0,
    );

    useEffect(() => {
        setLiveProducts(Products);
    }, [Products]);

    useEffect(() => {
        const source = new EventSource("/stock/events");
        const updateProducts = (event) => {
            try {
                setLiveProducts(JSON.parse(event.data));
            } catch {
                // Ignore malformed events; EventSource reconnects automatically.
            }
        };

        source.addEventListener("stock", updateProducts);
        return () => {
            source.removeEventListener("stock", updateProducts);
            source.close();
        };
    }, []);

    useEffect(() => () => {
        reservationSequence.current += 1;
        reservationQueue.current = reservationQueue.current
            .catch(() => {})
            .then(() => reserveCart([]))
            .catch(() => {});
    }, []);

    useEffect(() => {
        setadd((currentCart) => {
            let changed = false;
            const updatedCart = currentCart.map((item) => {
                const currentProduct = liveProducts.find(
                    (product) => Number(product.id) === Number(item.id),
                );
                if (!currentProduct) return item;
                const qty = Number(currentProduct.qty);
                if (item.qty === qty && item.available === currentProduct.available) {
                    return item;
                }
                changed = true;
                return { ...item, qty, available: currentProduct.available };
            });
            return changed ? updatedCart : currentCart;
        });
    }, [liveProducts]);

    useEffect(() => {
        const desiredCart = addtocart.map((item) => ({
            id: Number(item.id),
            qty: Number(item.order),
        }));
        const sequence = ++reservationSequence.current;
        setReservationPending(true);

        const timer = window.setTimeout(() => {
            reservationQueue.current = reservationQueue.current
                .catch(() => {})
                .then(() => reserveCart(desiredCart))
                .then((data) => {
                    if (sequence !== reservationSequence.current) return;
                    acceptedCart.current = addtocart;
                    setLiveProducts(data.products || []);
                    setCartError("");
                })
                .catch((error) => {
                    if (sequence !== reservationSequence.current) return;
                    const data = error.response?.data || {};
                    if (Array.isArray(data.products)) setLiveProducts(data.products);
                    setadd(acceptedCart.current);
                    setCartError(data.message || "Could not reserve this stock. Please try again.");
                })
                .finally(() => {
                    if (sequence === reservationSequence.current) {
                        setReservationPending(false);
                    }
                });
        }, 150);

        return () => window.clearTimeout(timer);
    }, [cartReservationKey]);

    const checkout = () => {
        if (reservationPending) {
            setCartNotice("Securing the latest stock for this cart. Please wait a moment.");
            return;
        }
        if (addtocart.length > 0) {
            const unavailableItem = addtocart.find((item) => {
                const currentProduct = liveProducts.find(
                    (product) => Number(product.id) === Number(item.id),
                );
                return currentProduct && (
                    !currentProduct.available ||
                    Number(currentProduct.qty) < Number(item.order)
                );
            });

            if (unavailableItem) {
                const currentProduct = liveProducts.find(
                    (product) => Number(product.id) === Number(unavailableItem.id),
                );
                setCartError(
                    !currentProduct?.available
                        ? `${unavailableItem.name} is marked sold out. Remove it or update the quantity before checkout.`
                        : Number(currentProduct?.qty) < 1
                          ? `${unavailableItem.name} just sold out. Remove it from your cart before checkout.`
                          : `Only ${currentProduct.qty} serving(s) of ${unavailableItem.name} remain. Update your cart before checkout.`,
                );
                return;
            }

            setCartError("");
            setCompletedReceipt(null);
            setConfirmOpen(true);
        } else {
            setCartNotice("Add an item to the cart before checking out.");
        }
    };

    const confirmPayment = async () => {
        if (checkoutInFlight.current) return;
        checkoutInFlight.current = true;
        setProcessing(true);

        try {
            await reserveCart(
                addtocart.map((item) => ({
                    id: Number(item.id),
                    qty: Number(item.order),
                })),
            );
        } catch (error) {
            const data = error.response?.data || {};
            if (Array.isArray(data.products)) setLiveProducts(data.products);
            setCartError(data.message || "Stock changed. Review your cart before payment.");
            setConfirmOpen(false);
            checkoutInFlight.current = false;
            setProcessing(false);
            return;
        }

        setCartNotice("");
        setCartError("");
        router.post(
            "/checkout",
            { addtocart, tax_percent: taxPercent },
            {
                onSuccess: (page) => {
                    if (page.props.flash?.error) {
                        setCartError(page.props.flash.error);
                        const currentProducts = page.props.Products || [];
                        setadd((currentCart) =>
                            currentCart.map((item) => {
                                const currentProduct = currentProducts.find(
                                    (product) => product.id === item.id,
                                );

                                return currentProduct
                                    ? {
                                          ...item,
                                          price: currentProduct.price,
                                          qty: currentProduct.qty,
                                          available: currentProduct.available,
                                      }
                                    : item;
                            }),
                        );
                        setConfirmOpen(false);
                        return;
                    }

                    const receiptTax =
                        Math.round(
                            (subtotal * (Number(taxPercent) / 100) + Number.EPSILON) *
                                100,
                        ) / 100;

                    setCompletedReceipt({
                        invoiceId: page.props.flash?.invoice_id,
                        items: [...addtocart],
                        subtotal,
                        taxPercent: Number(taxPercent),
                        tax: receiptTax,
                        createdAt: new Date().toISOString(),
                    });
                    setadd([]);
                },
                onFinish: () => {
                    checkoutInFlight.current = false;
                    setProcessing(false);
                },
            },
        );
    };

    const modifycart = (cart, qty) => {
        if (qty < 1) return;
        setCartError("");
        setadd((currentCart) =>
            currentCart.map((product) => {
                if (product.id == cart.id) {
                    return { ...product, order: qty, total: qty * product.price };
                }
                return { ...product };
            }),
        );
    };

    const removecart = (id) => {
        const removed = addtocart.find((product) => product.id == id);
        setadd((currentCart) => currentCart.filter((product) => product.id != id));
        setCartError("");
        if (removed) setCartNotice(`${removed.name} removed from cart.`);
    };

    const removeSoldOut = () => {
        const soldOutIds = new Set(
            addtocart
                .filter((item) => item.available === false || Number(item.qty) <= 0)
                .map((item) => item.id),
        );
        if (soldOutIds.size === 0) return;

        setadd((currentCart) => currentCart.filter((item) => !soldOutIds.has(item.id)));
        setCartError("");
        setCartNotice(`${soldOutIds.size} sold-out ${soldOutIds.size === 1 ? "item" : "items"} removed from the cart.`);
    };

    const resetOrder = () => {
        if (addtocart.length === 0) return;
        setadd([]);
        setCartError("");
        setCartNotice("Order reset. Your cart is clear.");
    };

    const addcart = (card) => {
        setCartError("");
        if (!card.available || Number(card.qty) < 1) {
            setCartError(`${card.name} was just reserved or sold out. Please choose another item.`);
            return;
        }
        setadd((currentCart) => {
            if (currentCart.some((cart) => cart.id == card.id)) {
                setCartNotice(`${card.name} is already in the cart.`);
                return currentCart;
            }
            setCartNotice(`${card.name} added to cart.`);
            return [...currentCart, { ...card, order: 1 }];
        });
    };

    return (
        <Layout bare>
            <Flash flash={{ success: cartNotice || flash?.success, error: cartError || flash?.error }} />
            <div className="grid min-h-[calc(100svh-4rem)] grid-cols-1 gap-4 p-4 lg:h-[calc(100svh-4rem)] lg:grid-cols-[minmax(320px,390px)_1fr] lg:overflow-hidden lg:p-6">
                <POSLeft
                    addtocart={addtocart}
                    removecart={removecart}
                    modifycart={modifycart}
                    removeSoldOut={removeSoldOut}
                    resetOrder={resetOrder}
                    checkout={checkout}
                    taxPercent={taxPercent}
                    reservationPending={reservationPending}
                />
                <POSRight
                    addcart={addcart}
                    Products={liveProducts}
                    Categories={Categories}
                    initialSearch={filters.search || ""}
                />
            </div>
            <CheckoutConfirmation
                open={confirmOpen}
                items={completedReceipt?.items || addtocart}
                subtotal={completedReceipt?.subtotal ?? subtotal}
                taxPercent={completedReceipt?.taxPercent ?? taxPercent}
                receipt={completedReceipt}
                onBack={() => setConfirmOpen(false)}
                onDone={() => {
                    setConfirmOpen(false);
                    setCompletedReceipt(null);
                }}
                onConfirm={confirmPayment}
                processing={processing}
            />
        </Layout>
    );
}
