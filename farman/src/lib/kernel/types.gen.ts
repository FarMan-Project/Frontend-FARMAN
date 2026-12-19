// Fichier généré par scripts/kernel-types.mjs : ne pas modifier à la main.
// Source : docs/kernel/openapi-2026-12-18.json (IWM Backend API 0.1.0-SNAPSHOT).
// 257 chemins et 398 schémas retenus sur 1737 chemins.

export interface paths {
    "/api/settings/agency/{agencyId}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["getAgencyOptions_2"];
        put: operations["updateAgencyOptions_2"];
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/payroll/employees/{payrollEmployeeId}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["get_7"];
        put: operations["update_7"];
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/payroll/employees/{payrollEmployeeId}/deactivate": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put: operations["deactivate"];
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/payroll/employees/data-source": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["getDataSource"];
        put: operations["setDataSource"];
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/stock/locations": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["list"];
        put: operations["upsert"];
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/product-core/warehouses/{id}/location": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put: operations["geolocate"];
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/product-core/products/{productId}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["get_9"];
        put: operations["rename"];
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/product-core/products/{productId}/virtual-credit-details": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put: operations["setVirtualCredit"];
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/product-core/products/{productId}/tangible-details": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["getTangible"];
        put: operations["setTangible"];
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/product-core/products/{productId}/subscription-details": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put: operations["setSubscription"];
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/product-core/products/{productId}/intangible-details": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["getIntangible"];
        put: operations["setIntangible"];
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/product-core/products/{productId}/digital-details": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put: operations["setDigital"];
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/product-core/products/{productId}/description": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put: operations["describe"];
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/product-core/products/{productId}/category": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put: operations["categorize"];
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/product-core/operational-resources/{id}/position": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put: operations["reportPosition"];
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/product-core/operational-resources/{id}/human-details": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put: operations["setHuman"];
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/product-core/operational-resources/{id}/facility-details": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put: operations["setFacility"];
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/product-core/operational-resources/{id}/capacity-details": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put: operations["setCapacity"];
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/organizations/{organizationId}/agencies/{agencyId}/operational-site-profile": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["getSiteProfile"];
        put: operations["upsertSiteProfile"];
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/employees/{membershipId}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put: operations["updateEmployee_1"];
        post?: never;
        delete: operations["removeEmployee"];
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/actors/me": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["getMyBusinessActorProfile"];
        put: operations["updateMyBusinessActorProfile"];
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/actors/me/identity": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put: operations["updateMyIdentity"];
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/payroll/employees": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["list_19"];
        put?: never;
        post: operations["create_14"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/payroll/employees/import": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: operations["importCsv"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/suppliers": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["listByOrganization_2"];
        put?: never;
        post: operations["create_21"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/suppliers/{thirdPartyId}/score/recompute": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: operations["recomputeScore"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/suppliers/{thirdPartyId}/resend-credentials": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: operations["resendCredentials"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/suppliers/{thirdPartyId}/bank-accounts": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["listBankAccounts_1"];
        put?: never;
        post: operations["addBankAccount"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/stock/transformations": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["list_25"];
        put?: never;
        post: operations["transform"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/stock/transfers": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["list_26"];
        put?: never;
        post: operations["request"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/stock/transfers/{transferId}/ship": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: operations["ship"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/stock/transfers/{transferId}/receive": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: operations["receive"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/stock/transfers/{transferId}/cancel": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: operations["cancel_2"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/stock/transfers/{transferId}/amend": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: operations["amend"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/stock/reservations": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: operations["reserve"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/stock/reservations/{reservationId}/release": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: operations["release"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/stock/receipts": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: operations["receive_1"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/stock/movements": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["listMovements"];
        put?: never;
        post: operations["record"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/stock/issues": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: operations["issue_1"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/sales/orders": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["listOrders"];
        put?: never;
        post: operations["createOrder"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/sales/orders/{orderId}/returns": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: operations["registerReturn_1"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/sales/orders/{orderId}/confirm": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: operations["confirmOrder"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/sales/orders/{orderId}/cancel": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: operations["cancelOrder"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/product-core/warehouses": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["list_32"];
        put?: never;
        post: operations["create_31"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/product-core/warehouses/{warehouseId}/locations": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["listLocations"];
        put?: never;
        post: operations["addLocation"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/product-core/units": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["list_33"];
        put?: never;
        post: operations["create_32"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/product-core/traceability/lots": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: operations["createLot"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/product-core/traceability/lots/{lotId}/release": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: operations["release_1"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/product-core/traceability/lots/{lotId}/quarantine": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: operations["quarantine"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/product-core/traceability/genealogy": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: operations["link"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/product-core/products": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["list_35"];
        put?: never;
        post: operations["define"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/product-core/products/{productId}/variants": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["listVariants"];
        put?: never;
        post: operations["addVariant"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/product-core/products/{productId}/variants/{variantId}/identifiers": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: operations["addIdentifier"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/product-core/products/{productId}/suspend": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: operations["suspend_2"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/product-core/products/{productId}/retire": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: operations["retire"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/product-core/products/{productId}/media": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["listMedia"];
        put?: never;
        post: operations["attachMedia"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/product-core/products/{productId}/media/{mediaId}/reorder": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: operations["reorderMedia"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/product-core/products/{productId}/media/{mediaId}/make-primary": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: operations["makePrimary"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/product-core/products/{productId}/attributes": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["listAttributes"];
        put?: never;
        post: operations["setAttribute"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/product-core/products/{productId}/activate": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: operations["activate_4"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/product-core/operational-resources": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: operations["create_36"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/product-core/offerings": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: operations["create_37"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/product-core/offerings/{id}/enable-sales": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: operations["enableSales"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/product-core/offerings/markets": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: operations["createMarket"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/product-core/offerings/delivery-options": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: operations["createDelivery"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/product-core/catalogs": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: operations["create_38"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/product-core/catalogs/{id}/sections": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: operations["addSection"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/product-core/catalogs/{id}/publish": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: operations["publish_1"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/product-core/catalogs/{id}/entries": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["listEntries"];
        put?: never;
        post: operations["addEntry"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/product-core/catalogs/entries/{entryId}/publish": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: operations["publishEntry"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/payments/wallets": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: operations["createWallet_1"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/payments/wallets/{walletId}/withdrawals": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["listWithdrawals"];
        put?: never;
        post: operations["withdraw"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/payments/wallets/{walletId}/withdrawals/challenge": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: operations["requestWithdrawalChallenge"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/payments/wallets/{walletId}/transfers": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: operations["transfer"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/payments/wallets/{walletId}/transfers/challenge": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: operations["requestTransferChallenge"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/payments/wallets/{walletId}/recharge": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: operations["recharge"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/payments/wallets/{walletId}/receive-codes": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: operations["issueReceiveCode"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/payments/wallets/{walletId}/pay": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: operations["pay_1"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/payments/wallets/{walletId}/payout-numbers": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["list_39"];
        put?: never;
        post: operations["add"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/payments/wallets/{walletId}/payout-numbers/{numberId}/withdrawals": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: operations["withdraw_1"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/payments/wallets/{walletId}/payout-numbers/{numberId}/withdrawals/challenge": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: operations["withdrawalChallenge"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/payments/wallets/{walletId}/payout-numbers/{numberId}/verify": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: operations["verify"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/payments/wallets/{walletId}/pay/challenge": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: operations["requestPaymentChallenge"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/payments/wallets/recharge-orders/{orderId}/refresh": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: operations["refreshRechargeOrder"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/payments/wallets/mine": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["myWallet"];
        put?: never;
        post: operations["ensureMyWallet"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/payments/wallets/agency/{agencyId}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: operations["createAgencyWallet"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/payments/wallets/agency/{agencyId}/recharge": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: operations["rechargeAgencyWallet"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/organizations": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["listOrganizations"];
        put?: never;
        post: operations["createOrganization"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/organizations/{organizationId}/transfer/{newOwnerId}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: operations["transferOwnership"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/organizations/{organizationId}/suspend": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: operations["suspendOrganization"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/organizations/{organizationId}/services": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["getOrganizationServices"];
        put?: never;
        post: operations["subscribe_5"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/organizations/{organizationId}/resources": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["listOrganizationResources"];
        put?: never;
        post: operations["registerOrganizationResource"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/organizations/{organizationId}/reopen": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: operations["reopenOrganization"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/organizations/{organizationId}/reject": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: operations["rejectOrganization"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/organizations/{organizationId}/generalized-inventory-campaigns": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["list_41"];
        put?: never;
        post: operations["plan"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/organizations/{organizationId}/generalized-inventory-campaigns/{campaignId}/submit": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: operations["submit_4"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/organizations/{organizationId}/generalized-inventory-campaigns/{campaignId}/start": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: operations["start_3"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/organizations/{organizationId}/generalized-inventory-campaigns/{campaignId}/approve": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: operations["approve_6"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/organizations/{organizationId}/domains": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["listOrganizationDomains"];
        put?: never;
        post: operations["linkOrganizationDomain"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/organizations/{organizationId}/delegation/manager": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: operations["assignManager"];
        delete: operations["removeManager"];
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/organizations/{organizationId}/delegation/change-requests": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["listPending"];
        put?: never;
        post: operations["submit_5"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/organizations/{organizationId}/delegation/change-requests/{requestId}/decision": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: operations["decide_2"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/organizations/{organizationId}/contacts": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["listOrganizationContacts"];
        put?: never;
        post: operations["createOrganizationContact"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/organizations/{organizationId}/commercial-subscriptions": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: operations["applyCommercialSubscription"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/organizations/{organizationId}/close": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: operations["closeOrganization"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/organizations/{organizationId}/certifications": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["listCertifications"];
        put?: never;
        post: operations["createCertification"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/organizations/{organizationId}/approve": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: operations["approveOrganization"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/organizations/{organizationId}/agencies": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["listAgencies"];
        put?: never;
        post: operations["createAgency"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/organizations/{organizationId}/agencies/{agencyId}/suspend": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: operations["suspendAgency"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/organizations/{organizationId}/agencies/{agencyId}/resources": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["listAgencyResources"];
        put?: never;
        post: operations["registerAgencyResource"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/organizations/{organizationId}/agencies/{agencyId}/physical-spaces": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["list_42"];
        put?: never;
        post: operations["create_44"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/organizations/{organizationId}/agencies/{agencyId}/operational-responsibilities": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["listResponsibilities"];
        put?: never;
        post: operations["assignResponsibility"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/organizations/{organizationId}/agencies/{agencyId}/close": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: operations["closeAgency"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/organizations/{organizationId}/agencies/{agencyId}/activate": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: operations["activateAgency"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/organizations/{organizationId}/addresses": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["listOrganizationAddresses"];
        put?: never;
        post: operations["createOrganizationAddress"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/organizations/{organizationId}/actors": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["listOrganizationActors"];
        put?: never;
        post: operations["linkOrganizationActor"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/organizations/{organizationId}/activities": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["listActivities"];
        put?: never;
        post: operations["createActivity"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/organizations/points-of-interest": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: operations["create_45"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/organizations/opening-hours": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: operations["upsert_3"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/organizations/commercial-subscriptions/plans": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: operations["createCommercialPlan"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/notifications/inbox/{deliveryId}/read": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: operations["markRead"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/employees/{membershipId}/resend-invitation": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: operations["resendInvitation"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/employees/invite": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: operations["inviteEmployee"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/employees/invitations/accept": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: operations["acceptInvitation"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/customers": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["listByOrganization_6"];
        put?: never;
        post: operations["create_54"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/customers/{thirdPartyId}/score/recompute": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: operations["recomputeScore_3"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/customers/{thirdPartyId}/resend-credentials": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: operations["resendCredentials_3"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/customers/{thirdPartyId}/bank-accounts": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["listBankAccounts_4"];
        put?: never;
        post: operations["addBankAccount_3"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/customers/{id}/link-employee/{memberId}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: operations["linkEmployee"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/business-domains": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["listDomains"];
        put?: never;
        post: operations["createDomain"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/auth/users/{userId}/reset-password": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: operations["adminResetPassword"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/auth/users/{userId}/mfa-exemption": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: operations["setMfaExemption"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/auth/sign-up": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: operations["signUp"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/auth/select-context": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: operations["selectContext"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/auth/reset-password": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: operations["resetPassword"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/auth/register": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: operations["register_19"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/auth/refresh": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: operations["refresh_4"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/auth/phone-verification/request": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: operations["requestPhoneVerification"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/auth/phone-verification/confirm": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: operations["confirmPhoneVerification"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/auth/password-reset/issue": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: operations["issuePasswordReset"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/auth/otp": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: operations["issueOtp"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/auth/otp/verify": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: operations["verifyOtp"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/auth/mfa/enable": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: operations["enableMfa"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/auth/mfa/disable": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: operations["disableMfa"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/auth/mfa/disable/challenge": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: operations["requestMfaDisable"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/auth/mfa/confirm": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: operations["confirmMfa"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/auth/me/spaces": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: operations["createOwnedSpace"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/auth/me/spaces/{tenantId}/deletion-challenge": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: operations["requestOwnedSpaceDeletion"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/auth/logout": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: operations["logout"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/auth/login": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: operations["login"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/auth/login/mfa/confirm": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: operations["confirmLoginMfa"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/auth/identity-migration/confirm": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: operations["confirmUsernameMigration"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/auth/identity-migration/challenge": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: operations["requestUsernameMigration"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/auth/identify": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: operations["identify"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/auth/forgot-password": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: operations["forgotPassword"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/auth/email-verification/resend": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: operations["resendEmailVerification"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/auth/email-verification/request": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: operations["requestEmailVerification"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/auth/email-verification/confirm": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: operations["confirmEmailVerification"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/auth/discover-sign-up-contexts": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: operations["discoverSignUpContexts"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/auth/discover-contexts": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: operations["discoverContexts"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/auth/change-password": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: operations["changePassword_1"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/auth/captcha": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: operations["issueCaptcha"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/auth/captcha/verify": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: operations["verifyCaptcha"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/auth/authorize": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: operations["authorize_1"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/actors/me/reactivate": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: operations["reactivateMyBusinessActorProfile"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/suppliers/{thirdPartyId}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["getById_6"];
        put?: never;
        post?: never;
        delete: operations["delete_15"];
        options?: never;
        head?: never;
        patch: operations["update_23"];
        trace?: never;
    };
    "/api/suppliers/{thirdPartyId}/qualification": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch: operations["qualify"];
        trace?: never;
    };
    "/api/suppliers/{thirdPartyId}/follow-up/schedule": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch: operations["scheduleFollowUp_1"];
        trace?: never;
    };
    "/api/suppliers/{thirdPartyId}/follow-up/complete": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch: operations["completeFollowUp_1"];
        trace?: never;
    };
    "/api/suppliers/{thirdPartyId}/deactivate": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch: operations["deactivate_8"];
        trace?: never;
    };
    "/api/suppliers/{thirdPartyId}/bank-account": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch: operations["defineBankAccount"];
        trace?: never;
    };
    "/api/suppliers/{thirdPartyId}/bank-accounts/{bankAccountId}/set-primary": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch: operations["setPrimaryBankAccount"];
        trace?: never;
    };
    "/api/suppliers/{thirdPartyId}/activate": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch: operations["activate_9"];
        trace?: never;
    };
    "/api/suppliers/{thirdPartyId}/accounting-account": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch: operations["defineAccountingAccount"];
        trace?: never;
    };
    "/api/sales/orders/{orderId}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["getOrder"];
        put?: never;
        post?: never;
        delete: operations["deleteOrder"];
        options?: never;
        head?: never;
        patch: operations["updateOrder"];
        trace?: never;
    };
    "/api/organizations/{organizationId}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["getOrganization"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch: operations["updateOrganization"];
        trace?: never;
    };
    "/api/organizations/{organizationId}/services/{serviceCode}/quota": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch: operations["updateQuota"];
        trace?: never;
    };
    "/api/organizations/{organizationId}/agencies/{agencyId}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch: operations["updateAgency"];
        trace?: never;
    };
    "/api/organizations/commercial-subscriptions/plans/{planCode}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post?: never;
        delete: operations["deleteCommercialPlan"];
        options?: never;
        head?: never;
        patch: operations["updateCommercialPlan"];
        trace?: never;
    };
    "/api/customers/{thirdPartyId}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["getById_9"];
        put?: never;
        post?: never;
        delete: operations["delete_19"];
        options?: never;
        head?: never;
        patch: operations["update_27"];
        trace?: never;
    };
    "/api/customers/{thirdPartyId}/qualification": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch: operations["qualify_3"];
        trace?: never;
    };
    "/api/customers/{thirdPartyId}/follow-up/schedule": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch: operations["scheduleFollowUp_4"];
        trace?: never;
    };
    "/api/customers/{thirdPartyId}/follow-up/complete": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch: operations["completeFollowUp_4"];
        trace?: never;
    };
    "/api/customers/{thirdPartyId}/deactivate": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch: operations["deactivate_11"];
        trace?: never;
    };
    "/api/customers/{thirdPartyId}/bank-account": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch: operations["defineBankAccount_3"];
        trace?: never;
    };
    "/api/customers/{thirdPartyId}/bank-accounts/{bankAccountId}/set-primary": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch: operations["setPrimaryBankAccount_3"];
        trace?: never;
    };
    "/api/customers/{thirdPartyId}/activate": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch: operations["activate_12"];
        trace?: never;
    };
    "/api/customers/{thirdPartyId}/accounting-account": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch: operations["defineAccountingAccount_3"];
        trace?: never;
    };
    "/api/v1/payroll/employees/template": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["template"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/suppliers/without-bank-account": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["listWithoutBankAccount"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/suppliers/without-accounting-account": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["listWithoutAccountingAccount"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/suppliers/statistics": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["statistics"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/suppliers/search": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["searchByOrganization"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/suppliers/by-bank-account/{bankAccountNumber}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["findByBankAccount"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/suppliers/by-accounting-account/{accountingAccount}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["findByAccountingAccount"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/stock/movements/agency": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["listAgencyMovements"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/stock/balances": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["getBalance_1"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/stock/balances/agency": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["listBalances"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/product-core/warehouses/near": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["near"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/product-core/units/{id}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["get_27"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/product-core/traceability/lots/{lotId}/trace-forward": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["traceForward"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/product-core/traceability/lots/{lotId}/trace-backward": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["traceBackward"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/product-core/products-media": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["listMedia_1"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/product-core/operational-resources/near": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["near_1"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/product-core/offerings/markets/serving": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["marketsServing"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/product-core/offerings/delivery-options/serving": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["deliveryServing"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/payments/wallets/{walletId}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["getWallet"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/payments/wallets/{walletId}/transactions": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["listTransactions_1"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/payments/wallets/{walletId}/recharge-orders": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["listWalletRechargeOrders"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/payments/wallets/{walletId}/holds": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["list_54"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/payments/wallets/{walletId}/can-operate": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["canOperate"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/payments/wallets/visible": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["visibleWallets"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/payments/wallets/recharge-orders/{orderId}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["getRechargeOrder"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/payments/wallets/owner/{ownerId}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["getWalletByOwner"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/organizations/{organizationId}/service-workspaces/{workspaceCode}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["serviceWorkspace"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/organizations/{organizationId}/resources/search": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["searchOrganizationResources"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/organizations/{organizationId}/resources/reservations": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["listOrganizationReservations"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/organizations/{organizationId}/resources/assignments": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["listOrganizationAssignments"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/organizations/{organizationId}/generalized-inventory": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["organizationInventory"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/organizations/{organizationId}/branding": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Get an organization's branding
         * @description Returns the organization's name, logo, tax number, and agency address/city, denormalized from any seller in the organization.
         */
        get: operations["getBranding"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/organizations/{organizationId}/asset-portfolio": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["organizationPortfolio"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/organizations/{organizationId}/agencies/{agencyId}/resources/search": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["searchAgencyResources"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/organizations/{organizationId}/agencies/{agencyId}/physical-spaces/tree": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["tree"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/organizations/{organizationId}/agencies/{agencyId}/operational-site": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["agencyOperationalSite"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/organizations/{organizationId}/agencies/{agencyId}/operational-site-readiness": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["readiness"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/organizations/{organizationId}/agencies/{agencyId}/generalized-inventory": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["agencyInventory"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/organizations/{organizationId}/agencies/{agencyId}/asset-portfolio": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["agencyPortfolio"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/organizations/{organizationId}/advanced-assets": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["organizationAssets"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/organizations/{organizationId}/advanced-assets/overview": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["overview_1"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/organizations/services/packs": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["listPacks"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/organizations/services/catalog": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["listCatalog"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/organizations/search": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["searchOrganizations"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/organizations/points-of-interest/{organizationId}/agencies/{agencyId}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["listByAgency"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/organizations/opening-hours/{organizationId}/agencies/{agencyId}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["listByAgency_1"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/organizations/my": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["listMyOrganizations"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/organizations/commercial-subscriptions/catalog": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["listCommercialSubscriptionCatalog"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/notifications/inbox": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["inbox"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/employees": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["listEmployees_1"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/employees/roles": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["listRoles_3"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/customers/without-bank-account": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["listWithoutBankAccount_3"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/customers/without-accounting-account": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["listWithoutAccountingAccount_3"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/customers/statistics": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["statistics_3"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/customers/search": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["searchByOrganization_3"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/customers/by-member/{memberId}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["getByMember"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/customers/by-bank-account/{bankAccountNumber}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["findByBankAccount_3"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/customers/by-accounting-account/{accountingAccount}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["findByAccountingAccount_3"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/auth/me/workspaces": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["myWorkspaces"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/auth/me/memberships": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["myMemberships"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/suppliers/{thirdPartyId}/bank-accounts/{bankAccountId}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post?: never;
        delete: operations["deleteBankAccount"];
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/product-core/products/{productId}/media/{mediaId}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post?: never;
        delete: operations["removeMedia"];
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/payments/wallets/{walletId}/payout-numbers/{numberId}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post?: never;
        delete: operations["remove"];
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/organizations/{organizationId}/services/{serviceCode}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post?: never;
        delete: operations["unsubscribe_4"];
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/organizations/{organizationId}/contacts/{contactId}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post?: never;
        delete: operations["deleteOrganizationContact"];
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/organizations/{organizationId}/addresses/{addressId}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post?: never;
        delete: operations["deleteOrganizationAddress"];
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/customers/{thirdPartyId}/bank-accounts/{bankAccountId}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post?: never;
        delete: operations["deleteBankAccount_3"];
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/customers/{id}/link-employee": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post?: never;
        delete: operations["unlinkEmployee"];
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/auth/me/spaces/{tenantId}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post?: never;
        delete: operations["deleteOwnedSpace"];
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
}
export type webhooks = Record<string, never>;
export interface components {
    schemas: {
        ApiResponseVoid: {
            success?: boolean;
            data?: unknown;
            message?: string;
            errorCode?: string;
            /** Format: date-time */
            timestamp?: string;
        };
        DeleteOwnedSpaceRequest: {
            challengeToken: string;
            code: string;
            confirmation: string;
            reason?: string;
        };
        ApiResponseOrganizationServicesResponse: {
            success?: boolean;
            data?: components["schemas"]["OrganizationServicesResponse"];
            message?: string;
            errorCode?: string;
            /** Format: date-time */
            timestamp?: string;
        };
        OrganizationServicesResponse: {
            /** Format: uuid */
            organizationId?: string;
            subscribedServices?: string[];
            effectiveServices?: string[];
            serviceQuotas?: components["schemas"]["OrganizationServiceQuotaResponse"][];
            dependencyIssues?: components["schemas"]["OrganizationServiceDependencyIssueResponse"][];
        };
        OrganizationServiceDependencyIssueResponse: {
            serviceCode?: string;
            missingRequiredServices?: string[];
            missingRecommendedServices?: string[];
        };
        OrganizationServiceQuotaResponse: {
            serviceCode?: string;
            /** Format: int64 */
            requestQuotaLimit?: number;
            /** Format: int64 */
            requestQuotaWindowSeconds?: number;
        };
        ApiResponseListUserMembershipResponse: {
            success?: boolean;
            data?: components["schemas"]["UserMembershipResponse"][];
            message?: string;
            errorCode?: string;
            /** Format: date-time */
            timestamp?: string;
        };
        UserMembershipResponse: {
            /** Format: uuid */
            tenantId?: string;
            /** Format: uuid */
            organizationId?: string;
            organizationCode?: string;
            organizationName?: string;
            organizationLogoUri?: string;
            roleCode?: string;
            roleName?: string;
            scopeType?: string;
            permissions?: string[];
        };
        ApiResponseListUserWorkspaceResponse: {
            success?: boolean;
            data?: components["schemas"]["UserWorkspaceResponse"][];
            message?: string;
            errorCode?: string;
            /** Format: date-time */
            timestamp?: string;
        };
        UserWorkspaceResponse: {
            /** Format: uuid */
            tenantId?: string;
            /** Format: uuid */
            organizationId?: string;
            organizationCode?: string;
            organizationName?: string;
            organizationLogoUri?: string;
            roleCode?: string;
            roleName?: string;
            scopeType?: string;
            permissions?: string[];
            serviceCode?: string;
            accessGranted?: boolean;
            accessDeniedReason?: string;
        };
        ApiResponseThirdPartyResponse: {
            success?: boolean;
            data?: components["schemas"]["ThirdPartyResponse"];
            message?: string;
            errorCode?: string;
            /** Format: date-time */
            timestamp?: string;
        };
        ThirdPartyResponse: {
            /** Format: uuid */
            id?: string;
            /** Format: uuid */
            tenantId?: string;
            /** Format: uuid */
            organizationId?: string;
            /** @enum {string} */
            partyType?: "ACTOR" | "ORGANIZATION" | "AGENCY";
            /** Format: uuid */
            partyId?: string;
            code?: string;
            enabled?: boolean;
            referenceCode?: string;
            displayName?: string;
            roles?: string[];
            prospect?: boolean;
            accountingAccount?: string;
            segment?: string;
            /** Format: int32 */
            qualificationScore?: number;
            /** Format: date-time */
            lastContactedAt?: string;
            /** Format: date-time */
            nextFollowUpAt?: string;
            followUpStatus?: string;
            active?: boolean;
            /** Format: date-time */
            convertedAt?: string;
            type?: string;
            legalForm?: string;
            uniqueIdentificationNumber?: string;
            tradeRegistrationNumber?: string;
            name?: string;
            acronym?: string;
            longName?: string;
            logoUri?: string;
            /** Format: uuid */
            logoId?: string;
            accountingAccountNumbers?: string[];
            authorizedPaymentMethods?: string[];
            authorizedCreditLimit?: number;
            maxDiscountRate?: number;
            vatSubject?: boolean;
            operationsBalance?: number;
            openingBalance?: number;
            /** Format: int32 */
            payTermNumber?: number;
            payTermType?: string;
            thirdPartyFamily?: string;
            classification?: string;
            taxNumber?: string;
            /** Format: int32 */
            loyaltyPoints?: number;
            /** Format: int32 */
            loyaltyPointsUsed?: number;
            /** Format: int32 */
            loyaltyPointsExpired?: number;
            /** Format: date-time */
            deletedAt?: string;
        };
        ApiResponseListThirdPartySearchResponse: {
            success?: boolean;
            data?: components["schemas"]["ThirdPartySearchResponse"][];
            message?: string;
            errorCode?: string;
            /** Format: date-time */
            timestamp?: string;
        };
        ThirdPartySearchResponse: {
            /** Format: uuid */
            id?: string;
            /** Format: uuid */
            tenantId?: string;
            /** Format: uuid */
            organizationId?: string;
            /** @enum {string} */
            partyType?: "ACTOR" | "ORGANIZATION" | "AGENCY";
            /** Format: uuid */
            partyId?: string;
            code?: string;
            name?: string;
            type?: string;
            longName?: string;
            roles?: string[];
            prospect?: boolean;
            segment?: string;
            /** Format: int32 */
            qualificationScore?: number;
            enabled?: boolean;
            followUpStatus?: string;
            referenceCode?: string;
            displayName?: string;
            active?: boolean;
        };
        ApiResponseThirdPartyStatisticsResponse: {
            success?: boolean;
            data?: components["schemas"]["ThirdPartyStatisticsResponse"];
            message?: string;
            errorCode?: string;
            /** Format: date-time */
            timestamp?: string;
        };
        ThirdPartyStatisticsResponse: {
            /** Format: int64 */
            totalCount?: number;
            /** Format: int64 */
            activeCount?: number;
            /** Format: int64 */
            inactiveCount?: number;
            /** Format: int64 */
            prospectCount?: number;
            /** Format: int64 */
            convertedCount?: number;
            /** Format: int64 */
            withBankAccountCount?: number;
        };
        ApiResponseListThirdPartyResponse: {
            success?: boolean;
            data?: components["schemas"]["ThirdPartyResponse"][];
            message?: string;
            errorCode?: string;
            /** Format: date-time */
            timestamp?: string;
        };
        ApiResponseListOrganizationRoleResponse: {
            success?: boolean;
            data?: components["schemas"]["OrganizationRoleResponse"][];
            message?: string;
            errorCode?: string;
            /** Format: date-time */
            timestamp?: string;
        };
        OrganizationRoleResponse: {
            /** Format: uuid */
            id?: string;
            code?: string;
            name?: string;
            permissions?: string[];
        };
        ApiResponseListEmployeeMembershipResponse: {
            success?: boolean;
            data?: components["schemas"]["EmployeeMembershipResponse"][];
            message?: string;
            errorCode?: string;
            /** Format: date-time */
            timestamp?: string;
        };
        EmployeeMembershipResponse: {
            /** Format: uuid */
            id?: string;
            /** Format: uuid */
            organizationId?: string;
            /** Format: uuid */
            userId?: string;
            /** Format: uuid */
            actorId?: string;
            email?: string;
            firstName?: string;
            lastName?: string;
            photoUri?: string;
            /** Format: uuid */
            photoId?: string;
            /** Format: uuid */
            agencyId?: string;
            agencyName?: string;
            /** Format: uuid */
            roleId?: string;
            roleName?: string;
            status?: string;
            jobTitle?: string;
            department?: string;
            phoneNumber?: string;
            employmentType?: string;
            matricule?: string;
            /** Format: date-time */
            joinedAt?: string;
        };
        NotificationDelivery: {
            /** Format: uuid */
            id?: string;
            /** Format: uuid */
            tenantId?: string;
            /** Format: uuid */
            organizationId?: string;
            /** Format: uuid */
            recipientUserId?: string;
            recipientAddress?: string;
            /** @enum {string} */
            channel?: "EMAIL" | "SMS" | "WHATSAPP" | "PUSH" | "WEBSOCKET" | "IN_APP";
            templateCode?: string;
            subject?: string;
            body?: string;
            variables?: {
                [key: string]: unknown;
            };
            metadata?: {
                [key: string]: string;
            };
            /** @enum {string} */
            status?: "PENDING" | "QUEUED" | "SENT" | "FAILED" | "CANCELLED";
            providerType?: string;
            providerMessageId?: string;
            errorMessage?: string;
            /** Format: date-time */
            requestedAt?: string;
            /** Format: date-time */
            sentAt?: string;
            /** Format: int32 */
            attempts?: number;
            /** Format: date-time */
            lastAttemptAt?: string;
            /** Format: date-time */
            readAt?: string;
        };
        ApiResponseCommercialSubscriptionCatalogResponse: {
            success?: boolean;
            data?: components["schemas"]["CommercialSubscriptionCatalogResponse"];
            message?: string;
            errorCode?: string;
            /** Format: date-time */
            timestamp?: string;
        };
        CommercialSubscriptionCatalogResponse: {
            plans?: components["schemas"]["CommercialPlanCatalogResponse"][];
            addOns?: components["schemas"]["CommercialAddOnCatalogResponse"][];
        };
        CommercialAddOnCatalogResponse: {
            code?: string;
            displayName?: string;
            description?: string;
            serviceCodes?: string[];
            compatiblePlanCodes?: string[];
            serviceQuotas?: components["schemas"]["CommercialServiceQuotaResponse"][];
        };
        CommercialServiceQuotaResponse: {
            serviceCode?: string;
            /** Format: int64 */
            requestQuotaLimit?: number;
            /** Format: int64 */
            requestQuotaWindowSeconds?: number;
        };
        CommercialPlanCatalogResponse: {
            code?: string;
            displayName?: string;
            description?: string;
            targetType?: string;
            packCodes?: string[];
            serviceCodes?: string[];
            compatibleAddOnCodes?: string[];
            serviceQuotas?: components["schemas"]["CommercialServiceQuotaResponse"][];
            systemDefault?: boolean;
        };
        ApiResponseListOrganizationResponse: {
            success?: boolean;
            data?: components["schemas"]["OrganizationResponse"][];
            message?: string;
            errorCode?: string;
            /** Format: date-time */
            timestamp?: string;
        };
        OrganizationResponse: {
            /** Format: uuid */
            id?: string;
            /** Format: uuid */
            tenantId?: string;
            /** Format: uuid */
            businessActorId?: string;
            governanceStatus?: string;
            /** Format: uuid */
            governedByUserId?: string;
            /** Format: date-time */
            governedAt?: string;
            governanceReason?: string;
            code?: string;
            service?: string;
            isIndividualBusiness?: boolean;
            email?: string;
            shortName?: string;
            longName?: string;
            description?: string;
            logoUri?: string;
            /** Format: uuid */
            logoId?: string;
            websiteUrl?: string;
            socialNetwork?: string;
            businessRegistrationNumber?: string;
            taxNumber?: string;
            capitalShare?: number;
            ceoName?: string;
            /** Format: int32 */
            yearFounded?: number;
            keywords?: string[];
            /** Format: int32 */
            numberOfEmployees?: number;
            legalForm?: string;
            isActive?: boolean;
            status?: string;
            /** Format: date-time */
            deletedAt?: string;
            legalName?: string;
            displayName?: string;
            organizationType?: string;
        };
        ApiResponseListOpeningHoursResponse: {
            success?: boolean;
            data?: components["schemas"]["OpeningHoursResponse"][];
            message?: string;
            errorCode?: string;
            /** Format: date-time */
            timestamp?: string;
        };
        OpeningHoursResponse: {
            /** Format: uuid */
            id?: string;
            /** Format: uuid */
            tenantId?: string;
            /** Format: uuid */
            organizationId?: string;
            /** Format: uuid */
            agencyId?: string;
            /** @enum {string} */
            dayOfWeek?: "MONDAY" | "TUESDAY" | "WEDNESDAY" | "THURSDAY" | "FRIDAY" | "SATURDAY" | "SUNDAY";
            opensAt?: string;
            closesAt?: string;
            closed?: boolean;
        };
        ApiResponseListPointOfInterestResponse: {
            success?: boolean;
            data?: components["schemas"]["PointOfInterestResponse"][];
            message?: string;
            errorCode?: string;
            /** Format: date-time */
            timestamp?: string;
        };
        PointOfInterestResponse: {
            /** Format: uuid */
            id?: string;
            /** Format: uuid */
            tenantId?: string;
            /** Format: uuid */
            organizationId?: string;
            /** Format: uuid */
            agencyId?: string;
            name?: string;
            poiType?: string;
            /** Format: double */
            latitude?: number;
            /** Format: double */
            longitude?: number;
        };
        ApiResponseListOrganizationSearchResponse: {
            success?: boolean;
            data?: components["schemas"]["OrganizationSearchResponse"][];
            message?: string;
            errorCode?: string;
            /** Format: date-time */
            timestamp?: string;
        };
        OrganizationSearchResponse: {
            /** Format: uuid */
            id?: string;
            /** Format: uuid */
            tenantId?: string;
            /** Format: uuid */
            businessActorId?: string;
            code?: string;
            service?: string;
            shortName?: string;
            longName?: string;
            legalForm?: string;
            isActive?: boolean;
            status?: string;
            legalName?: string;
            displayName?: string;
            organizationType?: string;
        };
        ApiResponseListOrganizationServiceCatalogResponse: {
            success?: boolean;
            data?: components["schemas"]["OrganizationServiceCatalogResponse"][];
            message?: string;
            errorCode?: string;
            /** Format: date-time */
            timestamp?: string;
        };
        OrganizationServiceCatalogResponse: {
            code?: string;
            name?: string;
            description?: string;
            mandatory?: boolean;
            subscribable?: boolean;
            requiredDependencies?: string[];
            recommendedDependencies?: string[];
            packs?: string[];
        };
        ApiResponseListOrganizationServicePackResponse: {
            success?: boolean;
            data?: components["schemas"]["OrganizationServicePackResponse"][];
            message?: string;
            errorCode?: string;
            /** Format: date-time */
            timestamp?: string;
        };
        OrganizationServicePackResponse: {
            code?: string;
            name?: string;
            description?: string;
            serviceCodes?: string[];
        };
        ApiResponseAdvancedAssetOverview: {
            success?: boolean;
            data?: components["schemas"]["AdvancedAssetOverview"];
            message?: string;
            errorCode?: string;
            /** Format: date-time */
            timestamp?: string;
        };
        AdvancedAssetOverview: {
            /** Format: int32 */
            totalAssets?: number;
            /** Format: int64 */
            compliantAssets?: number;
            /** Format: int64 */
            nonCompliantAssets?: number;
            /** Format: int64 */
            assetsWithExpiringWarranty?: number;
            totalAcquisitionCost?: number;
            totalCurrentValue?: number;
        };
        ApiResponseListAssetProfileResponse: {
            success?: boolean;
            data?: components["schemas"]["AssetProfileResponse"][];
            message?: string;
            errorCode?: string;
            /** Format: date-time */
            timestamp?: string;
        };
        AssetProfileResponse: {
            /** Format: uuid */
            id?: string;
            /** Format: uuid */
            organizationId?: string;
            /** Format: uuid */
            agencyId?: string;
            /** Format: uuid */
            resourceId?: string;
            /** Format: uuid */
            physicalSpaceId?: string;
            /** Format: uuid */
            ownerActorId?: string;
            /** Format: uuid */
            supplierThirdPartyId?: string;
            assetClass?: string;
            criticality?: string;
            lifecyclePhase?: string;
            complianceStatus?: string;
            acquisitionCost?: number;
            currentValue?: number;
            depreciationMethod?: string;
            /** Format: date-time */
            acquisitionDate?: string;
            /** Format: date-time */
            warrantyUntil?: string;
            /** Format: date-time */
            expectedRenewalDate?: string;
            /** Format: date-time */
            lastComplianceCheckAt?: string;
            /** Format: date-time */
            nextComplianceCheckAt?: string;
            maintenanceContractReference?: string;
            notes?: string;
        };
        ApiResponseAssetPortfolioView: {
            success?: boolean;
            data?: components["schemas"]["AssetPortfolioView"];
            message?: string;
            errorCode?: string;
            /** Format: date-time */
            timestamp?: string;
        };
        AssetPortfolioView: {
            scopeType?: string;
            /** Format: uuid */
            scopeId?: string;
            /** Format: uuid */
            organizationId?: string;
            /** Format: uuid */
            agencyId?: string;
            /** Format: int32 */
            totalResources?: number;
            /** Format: int64 */
            assignedResources?: number;
            /** Format: int64 */
            reservedResources?: number;
            /** Format: int64 */
            openMaintenanceCount?: number;
            countsByStatus?: {
                [key: string]: number;
            };
            countsByCategory?: {
                [key: string]: number;
            };
            resources?: components["schemas"]["AssetResourceView"][];
        };
        AssetResourceView: {
            /** Format: uuid */
            id?: string;
            /** Format: uuid */
            organizationId?: string;
            /** Format: uuid */
            agencyId?: string;
            resourceCode?: string;
            name?: string;
            category?: string;
            status?: string;
            ipAddress?: string;
            macAddress?: string;
            assignment?: components["schemas"]["TargetView"];
            reservation?: components["schemas"]["TargetView"];
            /** Format: int32 */
            maintenanceCount?: number;
            /** Format: int64 */
            openMaintenanceCount?: number;
        };
        TargetView: {
            targetType?: string;
            /** Format: uuid */
            targetId?: string;
            /** Format: date-time */
            at?: string;
            status?: string;
        };
        ApiResponseGeneralizedInventoryView: {
            success?: boolean;
            data?: components["schemas"]["GeneralizedInventoryView"];
            message?: string;
            errorCode?: string;
            /** Format: date-time */
            timestamp?: string;
        };
        GeneralizedInventoryView: {
            scopeType?: string;
            /** Format: uuid */
            scopeId?: string;
            /** Format: uuid */
            organizationId?: string;
            /** Format: uuid */
            agencyId?: string;
            /** Format: int32 */
            catalogProductCount?: number;
            /** Format: int32 */
            activeCatalogProductCount?: number;
            /** Format: int32 */
            scopedProductCount?: number;
            /** Format: int32 */
            validatedStockMovementCount?: number;
            /** Format: int32 */
            draftStockMovementCount?: number;
            netQuantity?: number;
            /** Format: int32 */
            inventorySessionCount?: number;
            /** Format: int32 */
            validatedInventorySessionCount?: number;
            /** Format: int32 */
            draftInventorySessionCount?: number;
            /** Format: int32 */
            transformationCount?: number;
            /** Format: int32 */
            validatedTransformationCount?: number;
            /** Format: int32 */
            draftTransformationCount?: number;
            /** Format: int32 */
            warehouseTransferCount?: number;
            /** Format: int32 */
            requestedWarehouseTransferCount?: number;
            /** Format: int32 */
            completedWarehouseTransferCount?: number;
            /** Format: int32 */
            physicalSpaceCount?: number;
            /** Format: int32 */
            activePhysicalSpaceCount?: number;
            /** Format: int64 */
            resourceCount?: number;
            /** Format: int64 */
            assignedResourceCount?: number;
            /** Format: int64 */
            reservedResourceCount?: number;
            /** Format: int64 */
            openMaintenanceCount?: number;
            /** Format: int32 */
            documentCount?: number;
            stockMovementsByType?: {
                [key: string]: number;
            };
            productPositions?: components["schemas"]["ProductPositionView"][];
        };
        ProductPositionView: {
            /** Format: uuid */
            productId?: string;
            sku?: string;
            name?: string;
            variantLabel?: string;
            onHandQuantity?: number;
        };
        ApiResponseOperationalSiteReadinessView: {
            success?: boolean;
            data?: components["schemas"]["OperationalSiteReadinessView"];
            message?: string;
            errorCode?: string;
            /** Format: date-time */
            timestamp?: string;
        };
        OperationalSiteReadinessView: {
            /** Format: uuid */
            organizationId?: string;
            /** Format: uuid */
            agencyId?: string;
            openingStatus?: string;
            /** Format: int32 */
            totalPhysicalSpaces?: number;
            /** Format: int64 */
            activePhysicalSpaces?: number;
            /** Format: int32 */
            totalResponsibilities?: number;
            /** Format: int64 */
            primaryResponsibilities?: number;
            ready?: boolean;
            readinessStatus?: string;
        };
        ApiResponseOperationalSiteView: {
            success?: boolean;
            data?: components["schemas"]["OperationalSiteView"];
            message?: string;
            errorCode?: string;
            /** Format: date-time */
            timestamp?: string;
        };
        OperationalSiteView: {
            scopeType?: string;
            /** Format: uuid */
            scopeId?: string;
            /** Format: uuid */
            organizationId?: string;
            /** Format: uuid */
            agencyId?: string;
            agencyType?: string;
            code?: string;
            name?: string;
            city?: string;
            country?: string;
            location?: string;
            active?: boolean;
            warehouse?: boolean;
            openingHours?: components["schemas"]["OpeningHoursView"][];
            upcomingExceptions?: components["schemas"]["OpeningHoursExceptionView"][];
            pointsOfInterest?: components["schemas"]["PointOfInterestView"][];
            physicalLayout?: components["schemas"]["PhysicalLayoutView"];
            assetPortfolio?: components["schemas"]["AssetPortfolioSnapshot"];
            documents?: components["schemas"]["SiteDocumentView"];
            inventory?: components["schemas"]["GeneralizedInventoryView"];
            capabilities?: string[];
        };
        SiteDocumentView: {
            /** Format: int32 */
            totalDocuments?: number;
            countsByCategory?: {
                [key: string]: number;
            };
        };
        AssetPortfolioSnapshot: {
            scopeType?: string;
            /** Format: uuid */
            scopeId?: string;
            /** Format: uuid */
            organizationId?: string;
            /** Format: uuid */
            agencyId?: string;
            /** Format: int32 */
            totalResources?: number;
            /** Format: int64 */
            assignedResources?: number;
            /** Format: int64 */
            reservedResources?: number;
            /** Format: int64 */
            openMaintenanceCount?: number;
            countsByStatus?: {
                [key: string]: number;
            };
            countsByCategory?: {
                [key: string]: number;
            };
        };
        PhysicalLayoutView: {
            /** Format: int32 */
            totalSpaces?: number;
            /** Format: int32 */
            activeSpaces?: number;
            /** Format: int32 */
            rootSpaceCount?: number;
            tree?: components["schemas"]["PhysicalSpaceNodeView"][];
        };
        PhysicalSpaceNodeView: {
            /** Format: uuid */
            id?: string;
            /** Format: uuid */
            parentSpaceId?: string;
            code?: string;
            name?: string;
            spaceType?: string;
            description?: string;
            /** Format: int32 */
            levelNumber?: number;
            /** Format: int32 */
            capacity?: number;
            active?: boolean;
            /** Format: int64 */
            assignedResources?: number;
            /** Format: int64 */
            reservedResources?: number;
            /** Format: int32 */
            documentCount?: number;
            children?: components["schemas"]["PhysicalSpaceNodeView"][];
        };
        PointOfInterestView: {
            /** Format: uuid */
            id?: string;
            name?: string;
            poiType?: string;
            /** Format: double */
            latitude?: number;
            /** Format: double */
            longitude?: number;
            /** Format: int32 */
            distanceMeters?: number;
            linkDescription?: string;
        };
        OpeningHoursExceptionView: {
            /** Format: date */
            exceptionDate?: string;
            label?: string;
            opensAt?: string;
            closesAt?: string;
            closed?: boolean;
        };
        OpeningHoursView: {
            /** @enum {string} */
            dayOfWeek?: "MONDAY" | "TUESDAY" | "WEDNESDAY" | "THURSDAY" | "FRIDAY" | "SATURDAY" | "SUNDAY";
            opensAt?: string;
            closesAt?: string;
            closed?: boolean;
        };
        ApiResponseListPhysicalSpaceResponse: {
            success?: boolean;
            data?: components["schemas"]["PhysicalSpaceResponse"][];
            message?: string;
            errorCode?: string;
            /** Format: date-time */
            timestamp?: string;
        };
        PhysicalSpaceResponse: {
            /** Format: uuid */
            id?: string;
            /** Format: uuid */
            tenantId?: string;
            /** Format: uuid */
            organizationId?: string;
            /** Format: uuid */
            agencyId?: string;
            /** Format: uuid */
            parentSpaceId?: string;
            code?: string;
            name?: string;
            spaceType?: string;
            description?: string;
            /** Format: int32 */
            levelNumber?: number;
            /** Format: int32 */
            capacity?: number;
            active?: boolean;
            children?: components["schemas"]["PhysicalSpaceResponse"][];
        };
        ApiResponseListMaterialResourceSearchResponse: {
            success?: boolean;
            data?: components["schemas"]["MaterialResourceSearchResponse"][];
            message?: string;
            errorCode?: string;
            /** Format: date-time */
            timestamp?: string;
        };
        MaterialResourceSearchResponse: {
            /** Format: uuid */
            id?: string;
            /** Format: uuid */
            tenantId?: string;
            /** Format: uuid */
            organizationId?: string;
            /** Format: uuid */
            agencyId?: string;
            resourceCode?: string;
            name?: string;
            category?: string;
            serialNumber?: string;
            status?: string;
            /** Format: double */
            latitude?: number;
            /** Format: double */
            longitude?: number;
            ipAddress?: string;
            macAddress?: string;
        };
        OrganizationBrandingResponse: {
            /** Format: uuid */
            organizationId?: string;
            organizationName?: string;
            organizationLogoUri?: string;
            organizationEmail?: string;
            taxNumber?: string;
            agencyCity?: string;
            agencyAddress?: string;
        };
        ApiResponseListResourceAssignmentResponse: {
            success?: boolean;
            data?: components["schemas"]["ResourceAssignmentResponse"][];
            message?: string;
            errorCode?: string;
            /** Format: date-time */
            timestamp?: string;
        };
        ResourceAssignmentResponse: {
            /** Format: uuid */
            id?: string;
            /** Format: uuid */
            resourceId?: string;
            assigneeType?: string;
            /** Format: uuid */
            assigneeId?: string;
            /** Format: date-time */
            assignedAt?: string;
            status?: string;
            /** Format: date-time */
            unassignedAt?: string;
        };
        ApiResponseListResourceReservationResponse: {
            success?: boolean;
            data?: components["schemas"]["ResourceReservationResponse"][];
            message?: string;
            errorCode?: string;
            /** Format: date-time */
            timestamp?: string;
        };
        ResourceReservationResponse: {
            /** Format: uuid */
            id?: string;
            /** Format: uuid */
            resourceId?: string;
            reserveeType?: string;
            /** Format: uuid */
            reserveeId?: string;
            reason?: string;
            /** Format: date-time */
            reservedAt?: string;
            status?: string;
            /** Format: date-time */
            releasedAt?: string;
        };
        ApiResponseServiceWorkspaceView: {
            success?: boolean;
            data?: components["schemas"]["ServiceWorkspaceView"];
            message?: string;
            errorCode?: string;
            /** Format: date-time */
            timestamp?: string;
        };
        ServiceWorkspaceView: {
            workspaceCode?: string;
            displayName?: string;
            description?: string;
            /** Format: uuid */
            organizationId?: string;
            requiredServiceCodes?: string[];
            subscribedServiceCodes?: string[];
            missingServiceCodes?: string[];
            /** Format: int32 */
            activeAgencyCount?: number;
            /** Format: int32 */
            activeOperationalAgencyCount?: number;
            /** Format: int32 */
            activeWarehouseCount?: number;
            assets?: components["schemas"]["WorkspaceAssetSummary"];
            inventory?: components["schemas"]["WorkspaceInventorySummary"];
            physicalLayout?: components["schemas"]["WorkspacePhysicalLayoutSummary"];
            documents?: components["schemas"]["WorkspaceDocumentSummary"];
            readiness?: components["schemas"]["WorkspaceReadiness"];
        };
        WorkspaceReadiness: {
            organizationReady?: boolean;
            servicesReady?: boolean;
            agenciesReady?: boolean;
            warehousesReady?: boolean;
            productsReady?: boolean;
            assetsReady?: boolean;
            physicalLayoutReady?: boolean;
            documentsReady?: boolean;
            ready?: boolean;
            missingCapabilities?: string[];
        };
        WorkspaceDocumentSummary: {
            /** Format: int32 */
            totalDocuments?: number;
            countsByTargetType?: {
                [key: string]: number;
            };
            countsByCategory?: {
                [key: string]: number;
            };
        };
        WorkspacePhysicalLayoutSummary: {
            /** Format: int32 */
            totalSpaces?: number;
            /** Format: int32 */
            activeSpaces?: number;
            /** Format: int32 */
            rootSpaceCount?: number;
        };
        WorkspaceInventorySummary: {
            /** Format: int32 */
            catalogProductCount?: number;
            /** Format: int32 */
            activeCatalogProductCount?: number;
            /** Format: int32 */
            scopedProductCount?: number;
            /** Format: int32 */
            validatedStockMovementCount?: number;
            /** Format: int32 */
            inventorySessionCount?: number;
            /** Format: int32 */
            warehouseTransferCount?: number;
        };
        WorkspaceAssetSummary: {
            /** Format: int64 */
            totalResources?: number;
            /** Format: int64 */
            assignedResources?: number;
            /** Format: int64 */
            reservedResources?: number;
            /** Format: int64 */
            openMaintenanceCount?: number;
        };
        ApiResponseWalletResponse: {
            success?: boolean;
            data?: components["schemas"]["WalletResponse"];
            message?: string;
            errorCode?: string;
            /** Format: date-time */
            timestamp?: string;
        };
        WalletResponse: {
            /** Format: uuid */
            id?: string;
            /** Format: uuid */
            ownerId?: string;
            ownerType?: string;
            ownerName?: string;
            balance?: number;
            /** Format: date-time */
            createdAt?: string;
            /** Format: date-time */
            updatedAt?: string;
        };
        ApiResponseWalletRechargeResponse: {
            success?: boolean;
            data?: components["schemas"]["WalletRechargeResponse"];
            message?: string;
            errorCode?: string;
            /** Format: date-time */
            timestamp?: string;
        };
        WalletRechargeResponse: {
            /** Format: uuid */
            orderId?: string;
            /** Format: uuid */
            walletId?: string;
            /** Format: uuid */
            paymentOrderId?: string;
            /** Format: uuid */
            transactionId?: string;
            /** @enum {string} */
            status?: "PENDING_PAYMENT" | "RECHARGED" | "FAILED" | "CANCELLED" | "EXPIRED";
            amount?: number;
            currency?: string;
            redirectUrl?: string;
            providerReference?: string;
            /** Format: date-time */
            createdAt?: string;
            /** Format: date-time */
            updatedAt?: string;
        };
        ApiResponseListVisibleWalletResponse: {
            success?: boolean;
            data?: components["schemas"]["VisibleWalletResponse"][];
            message?: string;
            errorCode?: string;
            /** Format: date-time */
            timestamp?: string;
        };
        VisibleWalletResponse: {
            scope?: string;
            /** Format: uuid */
            agencyId?: string;
            agencyName?: string;
            wallet?: components["schemas"]["WalletResponse"];
        };
        ApiResponseBoolean: {
            success?: boolean;
            data?: boolean;
            message?: string;
            errorCode?: string;
            /** Format: date-time */
            timestamp?: string;
        };
        ApiResponseWalletHoldsResponse: {
            success?: boolean;
            data?: components["schemas"]["WalletHoldsResponse"];
            message?: string;
            errorCode?: string;
            /** Format: date-time */
            timestamp?: string;
        };
        WalletHoldsResponse: {
            frozenAmount?: number;
            holds?: components["schemas"]["HoldResponse"][];
        };
        HoldResponse: {
            /** Format: uuid */
            id?: string;
            /** Format: uuid */
            checkoutSessionId?: string;
            /** Format: uuid */
            walletId?: string;
            amount?: number;
            releasedAmount?: number;
            refundedAmount?: number;
            remainingAmount?: number;
            currency?: string;
            status?: string;
            refundable?: boolean;
            /** Format: date-time */
            expiresAt?: string;
            expiryAction?: string;
            /** Format: date-time */
            createdAt?: string;
            /** Format: date-time */
            closedAt?: string;
        };
        ApiResponseListWalletRechargeResponse: {
            success?: boolean;
            data?: components["schemas"]["WalletRechargeResponse"][];
            message?: string;
            errorCode?: string;
            /** Format: date-time */
            timestamp?: string;
        };
        ApiResponseListTransactionResponse: {
            success?: boolean;
            data?: components["schemas"]["TransactionResponse"][];
            message?: string;
            errorCode?: string;
            /** Format: date-time */
            timestamp?: string;
        };
        TransactionResponse: {
            /** Format: uuid */
            id?: string;
            /** Format: uuid */
            organizationId?: string;
            chainCode?: string;
            transactionType?: string;
            sourceService?: string;
            sourceReference?: string;
            payloadHash?: string;
            senderFingerprint?: string;
            transactionHash?: string;
            status?: string;
            /** Format: uuid */
            blockId?: string;
            /** Format: int64 */
            blockHeight?: number;
            /** Format: date-time */
            createdAt?: string;
            /** Format: date-time */
            minedAt?: string;
        };
        ApiResponseListDeliveryView: {
            success?: boolean;
            data?: components["schemas"]["DeliveryView"][];
            message?: string;
            errorCode?: string;
            /** Format: date-time */
            timestamp?: string;
        };
        DeliveryView: {
            /** Format: uuid */
            id?: string;
            code?: string;
            name?: string;
            /** @enum {string} */
            deliveryType?: "PICKUP" | "STANDARD_SHIPPING" | "EXPRESS" | "SAME_DAY" | "DIGITAL_DELIVERY" | "FREIGHT";
            status?: string;
        };
        ApiResponseListMarketView: {
            success?: boolean;
            data?: components["schemas"]["MarketView"][];
            message?: string;
            errorCode?: string;
            /** Format: date-time */
            timestamp?: string;
        };
        MarketView: {
            /** Format: uuid */
            id?: string;
            code?: string;
            name?: string;
            currencyCode?: string;
            status?: string;
        };
        ApiResponseListResourceView: {
            success?: boolean;
            data?: components["schemas"]["ResourceView"][];
            message?: string;
            errorCode?: string;
            /** Format: date-time */
            timestamp?: string;
        };
        ResourceView: {
            /** Format: uuid */
            id?: string;
            /** Format: uuid */
            siteId?: string;
            resourceCode?: string;
            name?: string;
            /** @enum {string} */
            resourceType?: "HUMAN" | "EQUIPMENT" | "FACILITY" | "CAPACITY" | "VEHICLE" | "TOOL";
            status?: string;
            latitude?: number;
            longitude?: number;
        };
        ApiResponseListMediaView: {
            success?: boolean;
            data?: components["schemas"]["MediaView"][];
            message?: string;
            errorCode?: string;
            /** Format: date-time */
            timestamp?: string;
        };
        MediaView: {
            /** Format: uuid */
            id?: string;
            /** Format: uuid */
            productId?: string;
            /** @enum {string} */
            mediaType?: "IMAGE" | "VIDEO" | "AUDIO" | "DOCUMENT" | "MODEL_3D" | "OTHER";
            uri?: string;
            altText?: string;
            /** Format: int32 */
            sortOrder?: number;
            primary?: boolean;
        };
        ApiResponseListGenealogyView: {
            success?: boolean;
            data?: components["schemas"]["GenealogyView"][];
            message?: string;
            errorCode?: string;
            /** Format: date-time */
            timestamp?: string;
        };
        GenealogyView: {
            /** Format: uuid */
            id?: string;
            /** Format: uuid */
            inputLotId?: string;
            /** Format: uuid */
            outputLotId?: string;
            inputQuantity?: number;
        };
        ApiResponseUomView: {
            success?: boolean;
            data?: components["schemas"]["UomView"];
            message?: string;
            errorCode?: string;
            /** Format: date-time */
            timestamp?: string;
        };
        UomView: {
            /** Format: uuid */
            id?: string;
            code?: string;
            name?: string;
            symbol?: string;
            dimension?: string;
            baseFactor?: number;
            base?: boolean;
        };
        ApiResponseListWarehouseView: {
            success?: boolean;
            data?: components["schemas"]["WarehouseView"][];
            message?: string;
            errorCode?: string;
            /** Format: date-time */
            timestamp?: string;
        };
        WarehouseView: {
            /** Format: uuid */
            id?: string;
            /** Format: uuid */
            siteId?: string;
            code?: string;
            name?: string;
            /** @enum {string} */
            warehouseType?: "DISTRIBUTION" | "PRODUCTION" | "RETAIL" | "TRANSIT" | "COLD_STORAGE" | "BONDED" | "VIRTUAL";
            latitude?: number;
            longitude?: number;
            status?: string;
        };
        ApiResponseListStockBalanceResponse: {
            success?: boolean;
            data?: components["schemas"]["StockBalanceResponse"][];
            message?: string;
            errorCode?: string;
            /** Format: date-time */
            timestamp?: string;
        };
        StockBalanceResponse: {
            /** Format: uuid */
            organizationId?: string;
            /** Format: uuid */
            agencyId?: string;
            /** Format: uuid */
            productId?: string;
            onHandQuantity?: number;
            reservedQuantity?: number;
            availableQuantity?: number;
            averageUnitCost?: number;
            currency?: string;
        };
        ApiResponseStockBalanceResponse: {
            success?: boolean;
            data?: components["schemas"]["StockBalanceResponse"];
            message?: string;
            errorCode?: string;
            /** Format: date-time */
            timestamp?: string;
        };
        ApiResponseObject: {
            success?: boolean;
            data?: unknown;
            message?: string;
            errorCode?: string;
            /** Format: date-time */
            timestamp?: string;
        };
        ApiResponseCsvTemplateResponse: {
            success?: boolean;
            data?: components["schemas"]["CsvTemplateResponse"];
            message?: string;
            errorCode?: string;
            /** Format: date-time */
            timestamp?: string;
        };
        CsvTemplateResponse: {
            csv?: string;
            columns?: components["schemas"]["CsvColumnSpec"][];
        };
        CsvColumnSpec: {
            header?: string;
            required?: boolean;
            example?: string;
            acceptedValues?: string[];
        };
        ThirdPartyFollowUpRequest: {
            /** Format: date-time */
            contactedAt?: string;
            /** Format: date-time */
            nextFollowUpAt?: string;
        };
        ThirdPartyQualificationRequest: {
            segment?: string;
            /** Format: int32 */
            qualificationScore?: number;
        };
        UpdateThirdPartyRequest: {
            code: string;
            name: string;
            roles: string[];
            accountingAccount?: string;
            segment?: string;
            /** Format: int32 */
            qualificationScore?: number;
            enabled?: boolean;
            prospect?: boolean;
            type?: string;
            legalForm?: string;
            uniqueIdentificationNumber?: string;
            tradeRegistrationNumber?: string;
            acronym?: string;
            longName?: string;
            logoUri?: string;
            /** Format: uuid */
            logoId?: string;
            accountingAccountNumbers?: string[];
            authorizedPaymentMethods?: string[];
            authorizedCreditLimit?: number;
            maxDiscountRate?: number;
            vatSubject?: boolean;
            operationsBalance?: number;
            openingBalance?: number;
            /** Format: int32 */
            payTermNumber?: number;
            payTermType?: string;
            thirdPartyFamily?: string;
            classification?: string;
            taxNumber?: string;
        };
        ApiResponseCommercialPlanCatalogResponse: {
            success?: boolean;
            data?: components["schemas"]["CommercialPlanCatalogResponse"];
            message?: string;
            errorCode?: string;
            /** Format: date-time */
            timestamp?: string;
        };
        SaveCommercialPlanRequest: {
            code?: string;
            displayName?: string;
            description?: string;
            targetType?: string;
            packCodes?: string[];
            serviceCodes?: string[];
            compatibleAddOnCodes?: string[];
            serviceQuotas?: components["schemas"]["CommercialServiceQuota"][];
        };
        CommercialServiceQuota: {
            serviceCode?: string;
            /** Format: int64 */
            requestQuotaLimit?: number;
            /** Format: int64 */
            requestQuotaWindowSeconds?: number;
        };
        ApiResponseAgencyResponse: {
            success?: boolean;
            data?: components["schemas"]["AgencyResponse"];
            message?: string;
            errorCode?: string;
            /** Format: date-time */
            timestamp?: string;
        };
        AgencyResponse: {
            /** Format: uuid */
            id?: string;
            /** Format: uuid */
            tenantId?: string;
            /** Format: uuid */
            organizationId?: string;
            governanceStatus?: string;
            /** Format: uuid */
            governedByUserId?: string;
            /** Format: date-time */
            governedAt?: string;
            governanceReason?: string;
            code?: string;
            /** Format: uuid */
            ownerId?: string;
            /** Format: uuid */
            managerId?: string;
            name?: string;
            location?: string;
            description?: string;
            transferable?: boolean;
            active?: boolean;
            logoUri?: string;
            /** Format: uuid */
            logoId?: string;
            shortName?: string;
            longName?: string;
            isIndividualBusiness?: boolean;
            isHeadquarter?: boolean;
            country?: string;
            city?: string;
            /** Format: double */
            latitude?: number;
            /** Format: double */
            longitude?: number;
            openTime?: string;
            closeTime?: string;
            phone?: string;
            email?: string;
            whatsapp?: string;
            greetingMessage?: string;
            averageRevenue?: number;
            capitalShare?: number;
            registrationNumber?: string;
            socialNetwork?: string;
            taxNumber?: string;
            keywords?: string[];
            isPublic?: boolean;
            isBusiness?: boolean;
            /** Format: int32 */
            totalAffiliatedCustomers?: number;
            /** Format: date-time */
            deletedAt?: string;
            agencyType?: string;
        };
        UpdateAgencyRequest: {
            code: string;
            /** Format: uuid */
            ownerId?: string;
            /** Format: uuid */
            managerId?: string;
            name: string;
            location?: string;
            description?: string;
            transferable?: boolean;
            active?: boolean;
            logoUri?: string;
            /** Format: uuid */
            logoId?: string;
            shortName?: string;
            longName?: string;
            isIndividualBusiness?: boolean;
            isHeadquarter?: boolean;
            country?: string;
            city?: string;
            /** Format: double */
            latitude?: number;
            /** Format: double */
            longitude?: number;
            openTime?: string;
            closeTime?: string;
            phone?: string;
            email?: string;
            whatsapp?: string;
            greetingMessage?: string;
            averageRevenue?: number;
            capitalShare?: number;
            registrationNumber?: string;
            socialNetwork?: string;
            taxNumber?: string;
            keywords?: string[];
            isPublic?: boolean;
            isBusiness?: boolean;
            /** Format: int32 */
            totalAffiliatedCustomers?: number;
            agencyType?: string;
        };
        UpdateOrganizationServiceQuotaRequest: {
            /** Format: int64 */
            requestQuotaLimit: number;
            /** Format: int64 */
            requestQuotaWindowSeconds: number;
        };
        ApiResponseOrganizationResponse: {
            success?: boolean;
            data?: components["schemas"]["OrganizationResponse"];
            message?: string;
            errorCode?: string;
            /** Format: date-time */
            timestamp?: string;
        };
        UpdateOrganizationRequest: {
            code: string;
            service: string;
            isIndividualBusiness?: boolean;
            /** Format: email */
            email?: string;
            shortName: string;
            longName: string;
            description?: string;
            logoUri?: string;
            /** Format: uuid */
            logoId?: string;
            websiteUrl?: string;
            socialNetwork?: string;
            businessRegistrationNumber?: string;
            taxNumber?: string;
            capitalShare?: number;
            ceoName?: string;
            /** Format: int32 */
            yearFounded?: number;
            keywords?: string[];
            /** Format: int32 */
            numberOfEmployees?: number;
            legalForm?: string;
            isActive?: boolean;
            status?: string;
        };
        ApiResponseSalesOrderResponse: {
            success?: boolean;
            data?: components["schemas"]["SalesOrderResponse"];
            message?: string;
            errorCode?: string;
            /** Format: date-time */
            timestamp?: string;
        };
        SalesOrderResponse: {
            /** Format: uuid */
            id?: string;
            /** Format: uuid */
            tenantId?: string;
            /** Format: uuid */
            organizationId?: string;
            /** Format: uuid */
            agencyId?: string;
            /** Format: uuid */
            customerThirdPartyId?: string;
            /** Format: uuid */
            productId?: string;
            orderNumber?: string;
            quantity?: number;
            unitPrice?: number;
            totalQuantity?: number;
            subtotalAmount?: number;
            totalAmount?: number;
            currency?: string;
            status?: string;
            lines?: components["schemas"]["SalesOrderLineResponse"][];
        };
        SalesOrderLineResponse: {
            /** Format: uuid */
            productId?: string;
            quantity?: number;
            unitPrice?: number;
            lineAmount?: number;
        };
        CreateSalesOrderRequest: {
            /** Format: uuid */
            organizationId?: string;
            /** Format: uuid */
            agencyId?: string;
            /** Format: uuid */
            customerThirdPartyId?: string;
            /** Format: uuid */
            productId?: string;
            orderNumber?: string;
            quantity?: number;
            unitPrice?: number;
            currency: string;
            lines?: components["schemas"]["CreateSalesOrderLineRequest"][];
        };
        CreateSalesOrderLineRequest: {
            /** Format: uuid */
            productId: string;
            quantity: number;
            unitPrice: number;
        };
        ApiResponseBusinessActorResponse: {
            success?: boolean;
            data?: components["schemas"]["BusinessActorResponse"];
            message?: string;
            errorCode?: string;
            /** Format: date-time */
            timestamp?: string;
        };
        BusinessActorResponse: {
            /** Format: uuid */
            id?: string;
            /** Format: uuid */
            tenantId?: string;
            /** Format: uuid */
            actorId?: string;
            governanceStatus?: string;
            /** Format: uuid */
            governedByUserId?: string;
            /** Format: date-time */
            governedAt?: string;
            governanceReason?: string;
            code?: string;
            isIndividual?: boolean;
            isAvailable?: boolean;
            isVerified?: boolean;
            isActive?: boolean;
            type?: string;
            role?: string;
            qualifications?: string[];
            paymentMethods?: string[];
            addresses?: string[];
            biography?: string;
            /** Format: date-time */
            deletedAt?: string;
            name?: string;
            businessId?: string;
            niu?: string;
            tradeRegistryNumber?: string;
            website?: string;
            contactPhone?: string;
            privateAddress?: string;
            businessAddress?: string;
            businessProfile?: string;
        };
        AuthorizeRequest: {
            clientId?: string;
            redirectUri?: string;
            codeChallenge?: string;
            codeChallengeMethod?: string;
            scope?: string;
            nonce?: string;
        };
        ApiResponseCaptchaVerificationResponse: {
            success?: boolean;
            data?: components["schemas"]["CaptchaVerificationResponse"];
            message?: string;
            errorCode?: string;
            /** Format: date-time */
            timestamp?: string;
        };
        CaptchaVerificationResponse: {
            captchaVerificationToken?: string;
            /** Format: int64 */
            expiresInSeconds?: number;
        };
        VerifyCaptchaRequest: {
            captchaToken: string;
            answer: string;
        };
        ApiResponseCaptchaChallengeResponse: {
            success?: boolean;
            data?: components["schemas"]["CaptchaChallengeResponse"];
            message?: string;
            errorCode?: string;
            /** Format: date-time */
            timestamp?: string;
        };
        CaptchaChallengeResponse: {
            captchaToken?: string;
            prompt?: string;
            answerPreview?: string;
            /** Format: int64 */
            expiresInSeconds?: number;
        };
        ApiResponseUserAccountResponse: {
            success?: boolean;
            data?: components["schemas"]["UserAccountResponse"];
            message?: string;
            errorCode?: string;
            /** Format: date-time */
            timestamp?: string;
        };
        UserAccountResponse: {
            /** Format: uuid */
            id?: string;
            /** Format: uuid */
            tenantId?: string;
            /** Format: uuid */
            actorId?: string;
            username?: string;
            firstName?: string;
            lastName?: string;
            profession?: string;
            email?: string;
            recoveryEmail?: string;
            phoneNumber?: string;
            authProvider?: string;
            externalSubject?: string;
            status?: string;
            plan?: string;
            onboardingStatus?: string;
            /** Format: int32 */
            onboardingStep?: number;
            accountType?: string;
            businessType?: string;
            onboardingPayload?: string;
            emailVerified?: boolean;
            /** Format: date-time */
            emailVerifiedAt?: string;
            phoneVerified?: boolean;
            /** Format: date-time */
            phoneVerifiedAt?: string;
            mfaEnabled?: boolean;
            mfaChannel?: string;
            /** Format: uuid */
            avatarId?: string;
            /** Format: uuid */
            businessActorId?: string;
            businessActorStatus?: string;
            organizations?: components["schemas"]["UserOrganizationAccessResponse"][];
        };
        UserOrganizationAccessResponse: {
            /** Format: uuid */
            tenantId?: string;
            /** Format: uuid */
            organizationId?: string;
            organizationCode?: string;
            shortName?: string;
            longName?: string;
            displayName?: string;
            legalName?: string;
            services?: string[];
        };
        ChangePasswordRequest: {
            currentPassword?: string;
            newPassword?: string;
        };
        ApiResponseDiscoverLoginContextsResponse: {
            success?: boolean;
            data?: components["schemas"]["DiscoverLoginContextsResponse"];
            message?: string;
            errorCode?: string;
            /** Format: date-time */
            timestamp?: string;
        };
        DiscoverLoginContextsResponse: {
            selectionToken?: string;
            /** Format: int64 */
            expiresInSeconds?: number;
            contexts?: components["schemas"]["DiscoveredLoginContextResponse"][];
        };
        DiscoveredLoginContextResponse: {
            contextId?: string;
            /** Format: uuid */
            tenantId?: string;
            /** Format: uuid */
            userId?: string;
            /** Format: uuid */
            actorId?: string;
            label?: string;
            kind?: string;
            organizations?: components["schemas"]["UserOrganizationAccessResponse"][];
        };
        LoginRequest: {
            principal: string;
            password: string;
        };
        ApiResponseDiscoverSignUpContextsResponse: {
            success?: boolean;
            data?: components["schemas"]["DiscoverSignUpContextsResponse"];
            message?: string;
            errorCode?: string;
            /** Format: date-time */
            timestamp?: string;
        };
        DiscoverSignUpContextsResponse: {
            selectionToken?: string;
            /** Format: int64 */
            expiresInSeconds?: number;
            contexts?: components["schemas"]["SelectableSignUpContextResponse"][];
        };
        SelectableSignUpContextResponse: {
            contextId?: string;
            /** Format: uuid */
            tenantId?: string;
            /** Format: uuid */
            organizationId?: string;
            organizationCode?: string;
            organizationName?: string;
            organizationType?: string;
        };
        DiscoverSignUpContextsRequest: {
            organizationCode: string;
        };
        ConfirmEmailVerificationRequest: {
            verificationToken: string;
        };
        ApiResponseIssuedAuthChallengeResponse: {
            success?: boolean;
            data?: components["schemas"]["IssuedAuthChallengeResponse"];
            message?: string;
            errorCode?: string;
            /** Format: date-time */
            timestamp?: string;
        };
        IssuedAuthChallengeResponse: {
            deliveryMode?: string;
            challengeTokenPreview?: string;
            /** Format: int64 */
            expiresInSeconds?: number;
        };
        ApiResponseForgotPasswordResponse: {
            success?: boolean;
            data?: components["schemas"]["ForgotPasswordResponse"];
            message?: string;
            errorCode?: string;
            /** Format: date-time */
            timestamp?: string;
        };
        ForgotPasswordResponse: {
            principal?: string;
            /** Format: int64 */
            matchingAccountCount?: number;
            selectionToken?: string;
            /** Format: int64 */
            selectionTokenExpiresInSeconds?: number;
            contexts?: components["schemas"]["PasswordResetContextResponse"][];
        };
        PasswordResetContextResponse: {
            contextId?: string;
            /** Format: uuid */
            tenantId?: string;
            /** Format: uuid */
            userId?: string;
            /** Format: uuid */
            actorId?: string;
            username?: string;
            email?: string;
        };
        ForgotPasswordRequest: {
            principal: string;
        };
        ApiResponseIdentifyAccountResponse: {
            success?: boolean;
            data?: components["schemas"]["IdentifyAccountResponse"];
            message?: string;
            errorCode?: string;
            /** Format: date-time */
            timestamp?: string;
        };
        IdentifyAccountResponse: {
            principal?: string;
            accountExists?: boolean;
            nextStep?: string;
            /** Format: int64 */
            matchingAccountCount?: number;
        };
        IdentifyAccountRequest: {
            principal: string;
        };
        ApiResponseOtpChallengeResponse: {
            success?: boolean;
            data?: components["schemas"]["OtpChallengeResponse"];
            message?: string;
            errorCode?: string;
            /** Format: date-time */
            timestamp?: string;
        };
        OtpChallengeResponse: {
            deliveryMode?: string;
            challengeToken?: string;
            codePreview?: string;
            /** Format: int64 */
            expiresInSeconds?: number;
        };
        UsernameMigrationChallengeRequest: {
            recoveryEmail: string;
            password: string;
        };
        UsernameMigrationConfirmRequest: {
            challengeToken: string;
            code: string;
            username: string;
        };
        ApiResponseLoginResponse: {
            success?: boolean;
            data?: components["schemas"]["LoginResponse"];
            message?: string;
            errorCode?: string;
            /** Format: date-time */
            timestamp?: string;
        };
        LoginResponse: {
            /** Format: uuid */
            id?: string;
            /** Format: uuid */
            tenantId?: string;
            /** Format: uuid */
            actorId?: string;
            username?: string;
            email?: string;
            recoveryEmail?: string;
            phoneNumber?: string;
            authProvider?: string;
            externalSubject?: string;
            status?: string;
            plan?: string;
            onboardingStatus?: string;
            /** Format: int32 */
            onboardingStep?: number;
            accountType?: string;
            businessType?: string;
            onboardingPayload?: string;
            emailVerified?: boolean;
            /** Format: date-time */
            emailVerifiedAt?: string;
            phoneVerified?: boolean;
            /** Format: date-time */
            phoneVerifiedAt?: string;
            mfaEnabled?: boolean;
            mfaChannel?: string;
            accessToken?: string;
            sessionToken?: string;
            refreshToken?: string;
            tokenType?: string;
            /** Format: int64 */
            expiresInSeconds?: number;
            /** Format: int64 */
            refreshExpiresInSeconds?: number;
            /** Format: date-time */
            refreshExpiresAt?: string;
            sharedSession?: components["schemas"]["SharedSsoSessionResponse"];
            authorities?: string[];
            organizations?: components["schemas"]["UserOrganizationAccessResponse"][];
        };
        SharedSsoSessionResponse: {
            token?: string;
            tokenType?: string;
            /** Format: int64 */
            expiresInSeconds?: number;
        };
        ConfirmMfaLoginRequest: {
            mfaToken: string;
            code: string;
        };
        RefreshTokenRequest: {
            refreshToken: string;
        };
        ConfirmMfaRequest: {
            challengeToken: string;
            code: string;
        };
        DisableMfaRequest: {
            challengeToken?: string;
            code?: string;
        };
        EnableMfaRequest: {
            channel: string;
        };
        ApiResponseOtpVerificationResponse: {
            success?: boolean;
            data?: components["schemas"]["OtpVerificationResponse"];
            message?: string;
            errorCode?: string;
            /** Format: date-time */
            timestamp?: string;
        };
        OtpVerificationResponse: {
            verified?: boolean;
            channel?: string;
            recipient?: string;
            purpose?: string;
        };
        VerifyOtpRequest: {
            challengeToken: string;
            code: string;
            purpose?: string;
        };
        IssueOtpRequest: {
            channel: string;
            recipient: string;
            purpose?: string;
        };
        IssuePasswordResetRequest: {
            selectionToken: string;
            contextId: string;
        };
        ApiResponseRefreshTokenResponse: {
            success?: boolean;
            data?: components["schemas"]["RefreshTokenResponse"];
            message?: string;
            errorCode?: string;
            /** Format: date-time */
            timestamp?: string;
        };
        RefreshTokenResponse: {
            accessToken?: string;
            refreshToken?: string;
            tokenType?: string;
            /** Format: int64 */
            accessExpiresInSeconds?: number;
            /** Format: int64 */
            refreshExpiresInSeconds?: number;
            /** Format: date-time */
            refreshExpiresAt?: string;
        };
        RegisterUserRequest: {
            /** Format: uuid */
            actorId?: string;
            username: string;
            email: string;
            phoneNumber?: string;
            password?: string;
            authProvider: string;
            externalSubject?: string;
        };
        ResetPasswordRequest: {
            resetToken: string;
            newPassword: string;
        };
        SelectLoginContextRequest: {
            selectionToken: string;
            contextId: string;
            /** Format: uuid */
            organizationId?: string;
        };
        PublicSignUpRequest: {
            /** Format: uuid */
            tenantId?: string;
            signUpSelectionToken?: string;
            contextId?: string;
            firstName: string;
            lastName: string;
            username: string;
            email: string;
            phoneNumber?: string;
            password?: string;
            socialProvider?: string;
            externalSubject?: string;
            captchaVerificationToken?: string;
            accountType?: string;
            businessType?: string;
            onboardingData?: {
                [key: string]: unknown;
            };
        };
        MfaExemptionRequest: {
            exempt: boolean;
            reason: string;
        };
        ApiResponseAdminResetPasswordResponse: {
            success?: boolean;
            data?: components["schemas"]["AdminResetPasswordResponse"];
            message?: string;
            errorCode?: string;
            /** Format: date-time */
            timestamp?: string;
        };
        AdminResetPasswordResponse: {
            /** Format: uuid */
            userId?: string;
            username?: string;
            email?: string;
            temporaryPassword?: string;
        };
        ApiResponseBusinessDomainResponse: {
            success?: boolean;
            data?: components["schemas"]["BusinessDomainResponse"];
            message?: string;
            errorCode?: string;
            /** Format: date-time */
            timestamp?: string;
        };
        BusinessDomainResponse: {
            /** Format: uuid */
            id?: string;
            /** Format: uuid */
            tenantId?: string;
            code?: string;
            service?: string;
            /** Format: uuid */
            parentId?: string;
            name?: string;
            imageUri?: string;
            /** Format: uuid */
            imageId?: string;
            type?: string;
            typeLabel?: string;
            description?: string;
        };
        CreateBusinessDomainRequest: {
            code: string;
            service?: string;
            /** Format: uuid */
            parentId?: string;
            name: string;
            imageUri?: string;
            /** Format: uuid */
            imageId?: string;
            type?: string;
            typeLabel?: string;
            description?: string;
        };
        ApiResponseListBusinessDomainResponse: {
            success?: boolean;
            data?: components["schemas"]["BusinessDomainResponse"][];
            message?: string;
            errorCode?: string;
            /** Format: date-time */
            timestamp?: string;
        };
        ApiResponseThirdPartyBankAccountResponse: {
            success?: boolean;
            data?: components["schemas"]["ThirdPartyBankAccountResponse"];
            message?: string;
            errorCode?: string;
            /** Format: date-time */
            timestamp?: string;
        };
        ThirdPartyBankAccountResponse: {
            /** Format: uuid */
            id?: string;
            /** Format: uuid */
            thirdPartyId?: string;
            label?: string;
            bankName?: string;
            iban?: string;
            swiftBic?: string;
            currency?: string;
            primary?: boolean;
        };
        ThirdPartyBankAccountRequest: {
            label: string;
            bankName: string;
            iban: string;
            swiftBic?: string;
            currency?: string;
            primary?: boolean;
        };
        ApiResponseListThirdPartyBankAccountResponse: {
            success?: boolean;
            data?: components["schemas"]["ThirdPartyBankAccountResponse"][];
            message?: string;
            errorCode?: string;
            /** Format: date-time */
            timestamp?: string;
        };
        CreateCommercialThirdPartyRequest: {
            /** Format: uuid */
            organizationId: string;
            /** @enum {string} */
            partyType: "ACTOR" | "ORGANIZATION" | "AGENCY";
            /** Format: uuid */
            partyId: string;
            code: string;
            name: string;
            accountingAccount?: string;
            segment?: string;
            /** Format: int32 */
            qualificationScore?: number;
            enabled?: boolean;
            prospect?: boolean;
            type?: string;
            legalForm?: string;
            uniqueIdentificationNumber?: string;
            tradeRegistrationNumber?: string;
            acronym?: string;
            longName?: string;
            logoUri?: string;
            /** Format: uuid */
            logoId?: string;
            accountingAccountNumbers?: string[];
            authorizedPaymentMethods?: string[];
            authorizedCreditLimit?: number;
            maxDiscountRate?: number;
            vatSubject?: boolean;
            operationsBalance?: number;
            openingBalance?: number;
            /** Format: int32 */
            payTermNumber?: number;
            payTermType?: string;
            thirdPartyFamily?: string;
            classification?: string;
            taxNumber?: string;
        };
        ApiResponseEmployeeMembershipResponse: {
            success?: boolean;
            data?: components["schemas"]["EmployeeMembershipResponse"];
            message?: string;
            errorCode?: string;
            /** Format: date-time */
            timestamp?: string;
        };
        AcceptInvitationRequest: {
            token?: string;
        };
        InviteEmployeeRequest: {
            firstName?: string;
            lastName?: string;
            username?: string;
            /** Format: email */
            email: string;
            password?: string;
            /** Format: uuid */
            roleId?: string;
            /** Format: uuid */
            agencyId?: string;
            permissions?: string[];
            jobTitle?: string;
            department?: string;
            phoneNumber?: string;
            employmentType?: string;
            photoUri?: string;
            /** Format: uuid */
            photoId?: string;
        };
        ApiResponseOpeningHoursResponse: {
            success?: boolean;
            data?: components["schemas"]["OpeningHoursResponse"];
            message?: string;
            errorCode?: string;
            /** Format: date-time */
            timestamp?: string;
        };
        UpsertOpeningHoursRequest: {
            /** Format: uuid */
            organizationId: string;
            /** Format: uuid */
            agencyId: string;
            /** @enum {string} */
            dayOfWeek: "MONDAY" | "TUESDAY" | "WEDNESDAY" | "THURSDAY" | "FRIDAY" | "SATURDAY" | "SUNDAY";
            opensAt?: string;
            closesAt?: string;
            closed?: boolean;
        };
        ApiResponsePointOfInterestResponse: {
            success?: boolean;
            data?: components["schemas"]["PointOfInterestResponse"];
            message?: string;
            errorCode?: string;
            /** Format: date-time */
            timestamp?: string;
        };
        CreatePointOfInterestRequest: {
            /** Format: uuid */
            organizationId: string;
            /** Format: uuid */
            agencyId: string;
            name: string;
            poiType: string;
            /** Format: double */
            latitude?: number;
            /** Format: double */
            longitude?: number;
        };
        ApiResponseProposedActivityResponse: {
            success?: boolean;
            data?: components["schemas"]["ProposedActivityResponse"];
            message?: string;
            errorCode?: string;
            /** Format: date-time */
            timestamp?: string;
        };
        ProposedActivityResponse: {
            /** Format: uuid */
            id?: string;
            /** Format: uuid */
            organizationId?: string;
            type?: string;
            name?: string;
            rate?: number;
            description?: string;
        };
        CreateProposedActivityRequest: {
            type?: string;
            name: string;
            rate?: number;
            description?: string;
        };
        ApiResponseListProposedActivityResponse: {
            success?: boolean;
            data?: components["schemas"]["ProposedActivityResponse"][];
            message?: string;
            errorCode?: string;
            /** Format: date-time */
            timestamp?: string;
        };
        ApiResponseOrganizationActorResponse: {
            success?: boolean;
            data?: components["schemas"]["OrganizationActorResponse"];
            message?: string;
            errorCode?: string;
            /** Format: date-time */
            timestamp?: string;
        };
        OrganizationActorResponse: {
            /** Format: uuid */
            id?: string;
            /** Format: uuid */
            organizationId?: string;
            /** Format: uuid */
            actorId?: string;
            type?: string;
        };
        LinkOrganizationActorRequest: {
            /** Format: uuid */
            actorId: string;
            type?: string;
        };
        ApiResponseListOrganizationActorResponse: {
            success?: boolean;
            data?: components["schemas"]["OrganizationActorResponse"][];
            message?: string;
            errorCode?: string;
            /** Format: date-time */
            timestamp?: string;
        };
        ApiResponseAddressResponse: {
            success?: boolean;
            data?: components["schemas"]["AddressResponse"];
            message?: string;
            errorCode?: string;
            /** Format: date-time */
            timestamp?: string;
        };
        AddressResponse: {
            /** Format: uuid */
            id?: string;
            /** Format: uuid */
            tenantId?: string;
            /** @enum {string} */
            addressableType?: "ACTOR" | "ORGANIZATION" | "AGENCY" | "THIRD_PARTY" | "RESOURCE";
            /** Format: uuid */
            addressableId?: string;
            /** @enum {string} */
            type?: "HOME" | "WORK" | "BILLING" | "DELIVERY" | "REGISTERED" | "HEADQUARTER" | "OTHER";
            addressLine1?: string;
            addressLine2?: string;
            city?: string;
            state?: string;
            locality?: string;
            /** Format: uuid */
            countryId?: string;
            postalCode?: string;
            poBox?: string;
            isDefault?: boolean;
            neighborhood?: string;
            informalDescription?: string;
            /** Format: double */
            latitude?: number;
            /** Format: double */
            longitude?: number;
            /** Format: date-time */
            createdAt?: string;
            /** Format: date-time */
            updatedAt?: string;
            /** Format: date-time */
            deletedAt?: string;
        };
        NestedAddressRequest: {
            /** @enum {string} */
            type: "HOME" | "WORK" | "BILLING" | "DELIVERY" | "REGISTERED" | "HEADQUARTER" | "OTHER";
            addressLine1: string;
            addressLine2?: string;
            city?: string;
            state?: string;
            locality?: string;
            /** Format: uuid */
            countryId?: string;
            postalCode?: string;
            poBox?: string;
            isDefault?: boolean;
            neighborhood?: string;
            informalDescription?: string;
            /** Format: double */
            latitude?: number;
            /** Format: double */
            longitude?: number;
        };
        ApiResponseListAddressResponse: {
            success?: boolean;
            data?: components["schemas"]["AddressResponse"][];
            message?: string;
            errorCode?: string;
            /** Format: date-time */
            timestamp?: string;
        };
        GovernanceActionRequest: {
            reason?: string;
        };
        ApiResponseOperationalResponsibilityResponse: {
            success?: boolean;
            data?: components["schemas"]["OperationalResponsibilityResponse"];
            message?: string;
            errorCode?: string;
            /** Format: date-time */
            timestamp?: string;
        };
        OperationalResponsibilityResponse: {
            /** Format: uuid */
            id?: string;
            /** Format: uuid */
            organizationId?: string;
            /** Format: uuid */
            agencyId?: string;
            /** Format: uuid */
            physicalSpaceId?: string;
            /** Format: uuid */
            actorId?: string;
            responsibilityType?: string;
            primaryResponsibility?: boolean;
            active?: boolean;
            notes?: string;
        };
        AssignOperationalResponsibilityRequest: {
            /** Format: uuid */
            physicalSpaceId?: string;
            /** Format: uuid */
            actorId: string;
            responsibilityType: string;
            primaryResponsibility?: boolean;
            active?: boolean;
            notes?: string;
        };
        ApiResponseListOperationalResponsibilityResponse: {
            success?: boolean;
            data?: components["schemas"]["OperationalResponsibilityResponse"][];
            message?: string;
            errorCode?: string;
            /** Format: date-time */
            timestamp?: string;
        };
        ApiResponsePhysicalSpaceResponse: {
            success?: boolean;
            data?: components["schemas"]["PhysicalSpaceResponse"];
            message?: string;
            errorCode?: string;
            /** Format: date-time */
            timestamp?: string;
        };
        CreatePhysicalSpaceRequest: {
            /** Format: uuid */
            parentSpaceId?: string;
            code: string;
            name: string;
            spaceType: string;
            description?: string;
            /** Format: int32 */
            levelNumber?: number;
            /** Format: int32 */
            capacity?: number;
            active?: boolean;
        };
        ApiResponseMaterialResourceResponse: {
            success?: boolean;
            data?: components["schemas"]["MaterialResourceResponse"];
            message?: string;
            errorCode?: string;
            /** Format: date-time */
            timestamp?: string;
        };
        MaterialResourceResponse: {
            /** Format: uuid */
            id?: string;
            /** Format: uuid */
            tenantId?: string;
            /** Format: uuid */
            organizationId?: string;
            /** Format: uuid */
            agencyId?: string;
            resourceCode?: string;
            name?: string;
            category?: string;
            serialNumber?: string;
            status?: string;
            /** Format: double */
            latitude?: number;
            /** Format: double */
            longitude?: number;
            ipAddress?: string;
            macAddress?: string;
        };
        AgencyScopedResourceRequest: {
            resourceCode: string;
            name: string;
            category: string;
            serialNumber: string;
            /** Format: double */
            latitude?: number;
            /** Format: double */
            longitude?: number;
            ipAddress?: string;
            macAddress?: string;
        };
        ApiResponseListMaterialResourceResponse: {
            success?: boolean;
            data?: components["schemas"]["MaterialResourceResponse"][];
            message?: string;
            errorCode?: string;
            /** Format: date-time */
            timestamp?: string;
        };
        CreateAgencyRequest: {
            code: string;
            /** Format: uuid */
            ownerId?: string;
            /** Format: uuid */
            managerId?: string;
            name: string;
            location?: string;
            description?: string;
            transferable?: boolean;
            active?: boolean;
            logoUri?: string;
            /** Format: uuid */
            logoId?: string;
            shortName?: string;
            longName?: string;
            isIndividualBusiness?: boolean;
            isHeadquarter?: boolean;
            country?: string;
            city?: string;
            /** Format: double */
            latitude?: number;
            /** Format: double */
            longitude?: number;
            openTime?: string;
            closeTime?: string;
            phone?: string;
            email?: string;
            whatsapp?: string;
            greetingMessage?: string;
            averageRevenue?: number;
            capitalShare?: number;
            registrationNumber?: string;
            socialNetwork?: string;
            taxNumber?: string;
            keywords?: string[];
            isPublic?: boolean;
            isBusiness?: boolean;
            /** Format: int32 */
            totalAffiliatedCustomers?: number;
            agencyType?: string;
        };
        ApiResponseListAgencyResponse: {
            success?: boolean;
            data?: components["schemas"]["AgencyResponse"][];
            message?: string;
            errorCode?: string;
            /** Format: date-time */
            timestamp?: string;
        };
        ApiResponseCertificationResponse: {
            success?: boolean;
            data?: components["schemas"]["CertificationResponse"];
            message?: string;
            errorCode?: string;
            /** Format: date-time */
            timestamp?: string;
        };
        CertificationResponse: {
            /** Format: uuid */
            id?: string;
            /** Format: uuid */
            organizationId?: string;
            type?: string;
            name?: string;
            description?: string;
            /** Format: date-time */
            obtainmentDate?: string;
        };
        CreateCertificationRequest: {
            type?: string;
            name: string;
            description?: string;
            /** Format: date-time */
            obtainmentDate?: string;
        };
        ApiResponseListCertificationResponse: {
            success?: boolean;
            data?: components["schemas"]["CertificationResponse"][];
            message?: string;
            errorCode?: string;
            /** Format: date-time */
            timestamp?: string;
        };
        ApiResponseOrganizationCommercialSubscriptionResponse: {
            success?: boolean;
            data?: components["schemas"]["OrganizationCommercialSubscriptionResponse"];
            message?: string;
            errorCode?: string;
            /** Format: date-time */
            timestamp?: string;
        };
        OrganizationCommercialSubscriptionResponse: {
            /** Format: uuid */
            organizationId?: string;
            planCode?: string;
            addOnCodes?: string[];
            serviceCodes?: string[];
            serviceQuotas?: components["schemas"]["CommercialServiceQuotaResponse"][];
            dependencyIssues?: components["schemas"]["OrganizationServiceDependencyIssueResponse"][];
            entitlements?: components["schemas"]["OrganizationServicesResponse"];
        };
        ApplyCommercialSubscriptionRequest: {
            planCode: string;
            addOnCodes?: string[];
        };
        ApiResponseContactResponse: {
            success?: boolean;
            data?: components["schemas"]["ContactResponse"];
            message?: string;
            errorCode?: string;
            /** Format: date-time */
            timestamp?: string;
        };
        ContactResponse: {
            /** Format: uuid */
            id?: string;
            /** Format: uuid */
            tenantId?: string;
            /** @enum {string} */
            contactableType?: "ACTOR" | "ORGANIZATION" | "AGENCY" | "THIRD_PARTY" | "RESOURCE";
            /** Format: uuid */
            contactableId?: string;
            firstName?: string;
            lastName?: string;
            title?: string;
            isEmailVerified?: boolean;
            isPhoneNumberVerified?: boolean;
            isFavorite?: boolean;
            phoneNumber?: string;
            secondaryPhoneNumber?: string;
            faxNumber?: string;
            email?: string;
            secondaryEmail?: string;
            /** Format: date-time */
            emailVerifiedAt?: string;
            /** Format: date-time */
            phoneVerifiedAt?: string;
            /** Format: date-time */
            createdAt?: string;
            /** Format: date-time */
            updatedAt?: string;
            /** Format: date-time */
            deletedAt?: string;
        };
        NestedContactRequest: {
            firstName?: string;
            lastName?: string;
            title?: string;
            isEmailVerified?: boolean;
            isPhoneNumberVerified?: boolean;
            isFavorite?: boolean;
            phoneNumber?: string;
            secondaryPhoneNumber?: string;
            faxNumber?: string;
            email?: string;
            secondaryEmail?: string;
        };
        ApiResponseListContactResponse: {
            success?: boolean;
            data?: components["schemas"]["ContactResponse"][];
            message?: string;
            errorCode?: string;
            /** Format: date-time */
            timestamp?: string;
        };
        ApiResponseChangeRequestResponse: {
            success?: boolean;
            data?: components["schemas"]["ChangeRequestResponse"];
            message?: string;
            errorCode?: string;
            /** Format: date-time */
            timestamp?: string;
        };
        ChangeRequestResponse: {
            /** Format: uuid */
            id?: string;
            /** Format: uuid */
            organizationId?: string;
            /** Format: uuid */
            requestedByUserId?: string;
            action?: string;
            status?: string;
            decisionReason?: string;
        };
        DecisionRequest: {
            /** @enum {string} */
            decision: "ACCEPT" | "REJECT" | "REWORK" | "QUARANTINE" | "CONCESSION";
        };
        SubmitChangeRequest: {
            action?: string;
            payload?: string;
        };
        ApiResponseListChangeRequestResponse: {
            success?: boolean;
            data?: components["schemas"]["ChangeRequestResponse"][];
            message?: string;
            errorCode?: string;
            /** Format: date-time */
            timestamp?: string;
        };
        ApiResponseManagerResponse: {
            success?: boolean;
            data?: components["schemas"]["ManagerResponse"];
            message?: string;
            errorCode?: string;
            /** Format: date-time */
            timestamp?: string;
        };
        ManagerResponse: {
            /** Format: uuid */
            managerUserId?: string;
            /** Format: uuid */
            assignedByUserId?: string;
        };
        AssignManagerRequest: {
            /** Format: uuid */
            managerUserId?: string;
        };
        ApiResponseOrganizationDomainResponse: {
            success?: boolean;
            data?: components["schemas"]["OrganizationDomainResponse"];
            message?: string;
            errorCode?: string;
            /** Format: date-time */
            timestamp?: string;
        };
        OrganizationDomainResponse: {
            /** Format: uuid */
            id?: string;
            /** Format: uuid */
            organizationId?: string;
            /** Format: uuid */
            domainId?: string;
        };
        LinkOrganizationDomainRequest: {
            /** Format: uuid */
            domainId: string;
        };
        ApiResponseListOrganizationDomainResponse: {
            success?: boolean;
            data?: components["schemas"]["OrganizationDomainResponse"][];
            message?: string;
            errorCode?: string;
            /** Format: date-time */
            timestamp?: string;
        };
        ApiResponseCampaignResponse: {
            success?: boolean;
            data?: components["schemas"]["CampaignResponse"];
            message?: string;
            errorCode?: string;
            /** Format: date-time */
            timestamp?: string;
        };
        CampaignResponse: {
            /** Format: uuid */
            id?: string;
            /** Format: uuid */
            organizationId?: string;
            /** Format: uuid */
            agencyId?: string;
            /** Format: uuid */
            warehouseId?: string;
            /** Format: uuid */
            physicalSpaceId?: string;
            /** Format: uuid */
            supervisorActorId?: string;
            campaignCode?: string;
            campaignType?: string;
            status?: string;
            approvalRequired?: boolean;
            scopeType?: string;
            /** Format: date-time */
            scheduledAt?: string;
            /** Format: date-time */
            startedAt?: string;
            /** Format: date-time */
            completedAt?: string;
            variancePercent?: number;
            notes?: string;
        };
        SubmitCampaignRequest: {
            variancePercent: number;
        };
        PlanCampaignRequest: {
            /** Format: uuid */
            agencyId?: string;
            /** Format: uuid */
            warehouseId?: string;
            /** Format: uuid */
            physicalSpaceId?: string;
            /** Format: uuid */
            supervisorActorId?: string;
            campaignCode: string;
            campaignType: string;
            scopeType: string;
            /** Format: date-time */
            scheduledAt: string;
            notes?: string;
        };
        ApiResponseListCampaignResponse: {
            success?: boolean;
            data?: components["schemas"]["CampaignResponse"][];
            message?: string;
            errorCode?: string;
            /** Format: date-time */
            timestamp?: string;
        };
        OrganizationScopedResourceRequest: {
            /** Format: uuid */
            agencyId: string;
            resourceCode: string;
            name: string;
            category: string;
            serialNumber: string;
            /** Format: double */
            latitude?: number;
            /** Format: double */
            longitude?: number;
            ipAddress?: string;
            macAddress?: string;
        };
        SubscribeOrganizationServiceRequest: {
            serviceCode: string;
            /** Format: int64 */
            requestQuotaLimit?: number;
            /** Format: int64 */
            requestQuotaWindowSeconds?: number;
        };
        CreateOrganizationRequest: {
            /** Format: uuid */
            businessActorId: string;
            code: string;
            service: string;
            isIndividualBusiness?: boolean;
            /** Format: email */
            email?: string;
            shortName: string;
            longName: string;
            description?: string;
            logoUri?: string;
            /** Format: uuid */
            logoId?: string;
            websiteUrl?: string;
            socialNetwork?: string;
            businessRegistrationNumber?: string;
            taxNumber?: string;
            capitalShare?: number;
            ceoName?: string;
            /** Format: int32 */
            yearFounded?: number;
            keywords?: string[];
            /** Format: int32 */
            numberOfEmployees?: number;
            legalForm?: string;
            isActive?: boolean;
            status?: string;
        };
        WalletRechargeRequest: {
            amount?: number;
            currency?: string;
            clientId?: string;
            /** @enum {string} */
            provider?: "MYCOOLPAY" | "STRIPE";
            /** @enum {string} */
            method?: "MOBILE_MONEY" | "ORANGE_MONEY" | "MTN_MOBILE_MONEY" | "CARD";
            payerReference?: string;
            idempotencyKey?: string;
        };
        CreateWalletRequest: {
            /** Format: uuid */
            organizationId?: string;
            label?: string;
        };
        ApiResponsePaymentChallengeResponse: {
            success?: boolean;
            data?: components["schemas"]["PaymentChallengeResponse"];
            message?: string;
            errorCode?: string;
            /** Format: date-time */
            timestamp?: string;
        };
        PaymentChallengeResponse: {
            challengeToken?: string;
            /** Format: int64 */
            expiresInSeconds?: number;
            codePreview?: string;
        };
        PaymentChallengeRequest: {
            amount?: number;
            reference?: string;
        };
        ApiResponsePayoutNumberResponse: {
            success?: boolean;
            data?: components["schemas"]["PayoutNumberResponse"];
            message?: string;
            errorCode?: string;
            /** Format: date-time */
            timestamp?: string;
        };
        PayoutNumberResponse: {
            /** Format: uuid */
            id?: string;
            maskedPhone?: string;
            operator?: string;
            status?: string;
            /** Format: date-time */
            codeExpiresAt?: string;
            /** Format: date-time */
            verifiedAt?: string;
            /** Format: date-time */
            createdAt?: string;
        };
        VerifyPayoutNumberRequest: {
            code?: string;
        };
        PayoutNumberChallengeRequest: {
            amount?: number;
        };
        ApiResponseTransactionResponse: {
            success?: boolean;
            data?: components["schemas"]["TransactionResponse"];
            message?: string;
            errorCode?: string;
            /** Format: date-time */
            timestamp?: string;
        };
        PayoutNumberWithdrawalRequest: {
            amount?: number;
            currency?: string;
            challengeToken?: string;
            code?: string;
        };
        AddPayoutNumberRequest: {
            phoneNumber?: string;
            /** @enum {string} */
            method?: "MOBILE_MONEY" | "ORANGE_MONEY" | "MTN_MOBILE_MONEY" | "CARD";
        };
        ApiResponseListPayoutNumberResponse: {
            success?: boolean;
            data?: components["schemas"]["PayoutNumberResponse"][];
            message?: string;
            errorCode?: string;
            /** Format: date-time */
            timestamp?: string;
        };
        TransactionRequest: {
            /** Format: uuid */
            organizationId?: string;
            chainCode?: string;
            transactionType?: string;
            sourceService?: string;
            sourceReference?: string;
            payload?: string;
            payloadHash?: string;
            senderPublicKey?: string;
            signature?: string;
        };
        ApiResponseReceiveCodeResponse: {
            success?: boolean;
            data?: components["schemas"]["ReceiveCodeResponse"];
            message?: string;
            errorCode?: string;
            /** Format: date-time */
            timestamp?: string;
        };
        ReceiveCodeResponse: {
            code?: string;
            /** Format: date-time */
            expiresAt?: string;
            /** Format: int64 */
            expiresInSeconds?: number;
        };
        ReceiveCodeRequest: {
            /** Format: int32 */
            validitySeconds?: number;
        };
        TransferChallengeRequest: {
            recipientCode?: string;
            amount?: number;
            reference?: string;
        };
        TransferRequest: {
            recipientCode?: string;
            amount?: number;
            reference?: string;
            challengeToken?: string;
            code?: string;
        };
        WithdrawalChallengeRequest: {
            amount?: number;
            phoneNumber?: string;
        };
        WithdrawalRequest: {
            amount?: number;
            currency?: string;
            phoneNumber?: string;
            /** @enum {string} */
            method?: "MOBILE_MONEY" | "ORANGE_MONEY" | "MTN_MOBILE_MONEY" | "CARD";
            recipientName?: string;
            challengeToken?: string;
            code?: string;
        };
        ApiResponseListWalletWithdrawal: {
            success?: boolean;
            data?: components["schemas"]["WalletWithdrawal"][];
            message?: string;
            errorCode?: string;
            /** Format: date-time */
            timestamp?: string;
        };
        WalletWithdrawal: {
            /** Format: uuid */
            id?: string;
            /** Format: uuid */
            tenantId?: string;
            /** Format: uuid */
            walletId?: string;
            amount?: number;
            currency?: string;
            operator?: string;
            maskedPhone?: string;
            status?: string;
            providerReference?: string;
            message?: string;
            /** Format: uuid */
            debitTransactionId?: string;
            /** Format: date-time */
            createdAt?: string;
            /** Format: date-time */
            updatedAt?: string;
        };
        ApiResponseEntryView: {
            success?: boolean;
            data?: components["schemas"]["EntryView"];
            message?: string;
            errorCode?: string;
            /** Format: date-time */
            timestamp?: string;
        };
        EntryView: {
            /** Format: uuid */
            id?: string;
            /** Format: uuid */
            productOfferingId?: string;
            /** Format: int32 */
            displayOrder?: number;
            publicationStatus?: string;
        };
        EntryRequest: {
            /** Format: uuid */
            sectionId?: string;
            /** Format: uuid */
            productOfferingId: string;
            /** Format: int32 */
            displayOrder?: number;
        };
        ApiResponseListEntryView: {
            success?: boolean;
            data?: components["schemas"]["EntryView"][];
            message?: string;
            errorCode?: string;
            /** Format: date-time */
            timestamp?: string;
        };
        ApiResponseCatalogView: {
            success?: boolean;
            data?: components["schemas"]["CatalogView"];
            message?: string;
            errorCode?: string;
            /** Format: date-time */
            timestamp?: string;
        };
        CatalogView: {
            /** Format: uuid */
            id?: string;
            code?: string;
            name?: string;
            /** @enum {string} */
            catalogType?: "RETAIL" | "WHOLESALE" | "INTERNAL" | "PARTNER" | "SEASONAL";
            status?: string;
        };
        ApiResponseUUID: {
            success?: boolean;
            /** Format: uuid */
            data?: string;
            message?: string;
            errorCode?: string;
            /** Format: date-time */
            timestamp?: string;
        };
        SectionRequest: {
            /** Format: uuid */
            parentSectionId?: string;
            code: string;
            name: string;
            /** Format: int32 */
            displayOrder?: number;
        };
        CreateRequest: {
            /** Format: uuid */
            organizationId?: string;
            /** Format: uuid */
            employeeId?: string;
            type?: string;
            beneficiary?: string;
            reference?: string;
            totalAmount?: number;
            monthlyAmount?: number;
        };
        ApiResponseDeliveryView: {
            success?: boolean;
            data?: components["schemas"]["DeliveryView"];
            message?: string;
            errorCode?: string;
            /** Format: date-time */
            timestamp?: string;
        };
        DeliveryRequest: {
            /** Format: uuid */
            organizationId: string;
            code: string;
            name: string;
            /** @enum {string} */
            deliveryType: "PICKUP" | "STANDARD_SHIPPING" | "EXPRESS" | "SAME_DAY" | "DIGITAL_DELIVERY" | "FREIGHT";
            serviceAreaWkt?: string;
        };
        ApiResponseMarketView: {
            success?: boolean;
            data?: components["schemas"]["MarketView"];
            message?: string;
            errorCode?: string;
            /** Format: date-time */
            timestamp?: string;
        };
        MarketRequest: {
            /** Format: uuid */
            organizationId: string;
            code: string;
            name: string;
            currencyCode: string;
            serviceAreaWkt?: string;
        };
        ApiResponseOfferingView: {
            success?: boolean;
            data?: components["schemas"]["OfferingView"];
            message?: string;
            errorCode?: string;
            /** Format: date-time */
            timestamp?: string;
        };
        OfferingView: {
            /** Format: uuid */
            id?: string;
            /** Format: uuid */
            organizationProductId?: string;
            offeringCode?: string;
            salesStatus?: string;
        };
        ApiResponseResourceView: {
            success?: boolean;
            data?: components["schemas"]["ResourceView"];
            message?: string;
            errorCode?: string;
            /** Format: date-time */
            timestamp?: string;
        };
        ApiResponseProductView: {
            success?: boolean;
            data?: components["schemas"]["ProductView"];
            message?: string;
            errorCode?: string;
            /** Format: date-time */
            timestamp?: string;
        };
        ProductView: {
            /** Format: uuid */
            id?: string;
            globalCode?: string;
            name?: string;
            shortDescription?: string;
            longDescription?: string;
            /** @enum {string} */
            nature?: "TANGIBLE" | "INTANGIBLE";
            /** @enum {string} */
            articleKind?: "RAW_MATERIAL" | "SEMI_FINISHED" | "FINISHED";
            lifecycleStatus?: string;
            /** Format: uuid */
            defaultUomId?: string;
            /** Format: uuid */
            categoryId?: string;
            /** Format: date */
            launchDate?: string;
            /** Format: date */
            discontinueDate?: string;
        };
        ApiResponseAttributeView: {
            success?: boolean;
            data?: components["schemas"]["AttributeView"];
            message?: string;
            errorCode?: string;
            /** Format: date-time */
            timestamp?: string;
        };
        AttributeView: {
            /** Format: uuid */
            id?: string;
            /** Format: uuid */
            productId?: string;
            /** Format: uuid */
            attributeDefinitionId?: string;
            value?: string;
            locale?: string;
        };
        AttributeRequest: {
            /** Format: uuid */
            attributeDefinitionId: string;
            value: string;
            locale?: string;
        };
        ApiResponseListAttributeView: {
            success?: boolean;
            data?: components["schemas"]["AttributeView"][];
            message?: string;
            errorCode?: string;
            /** Format: date-time */
            timestamp?: string;
        };
        ApiResponseMediaView: {
            success?: boolean;
            data?: components["schemas"]["MediaView"];
            message?: string;
            errorCode?: string;
            /** Format: date-time */
            timestamp?: string;
        };
        ReorderRequest: {
            /** Format: int32 */
            sortOrder?: number;
        };
        MediaRequest: {
            /** @enum {string} */
            mediaType: "IMAGE" | "VIDEO" | "AUDIO" | "DOCUMENT" | "MODEL_3D" | "OTHER";
            uri: string;
            /** Format: int32 */
            sortOrder?: number;
        };
        ApiResponseIdentifierView: {
            success?: boolean;
            data?: components["schemas"]["IdentifierView"];
            message?: string;
            errorCode?: string;
            /** Format: date-time */
            timestamp?: string;
        };
        IdentifierView: {
            /** Format: uuid */
            id?: string;
            /** Format: uuid */
            productVariantId?: string;
            /** @enum {string} */
            type?: "GTIN" | "EAN" | "UPC" | "ISBN" | "MPN" | "SKU_ALIAS" | "INTERNAL" | "CUSTOM";
            value?: string;
            primary?: boolean;
        };
        AddIdentifierRequest: {
            /** @enum {string} */
            type: "GTIN" | "EAN" | "UPC" | "ISBN" | "MPN" | "SKU_ALIAS" | "INTERNAL" | "CUSTOM";
            value: string;
            primary?: boolean;
        };
        ApiResponseVariantView: {
            success?: boolean;
            data?: components["schemas"]["VariantView"];
            message?: string;
            errorCode?: string;
            /** Format: date-time */
            timestamp?: string;
        };
        VariantView: {
            /** Format: uuid */
            id?: string;
            /** Format: uuid */
            productId?: string;
            sku?: string;
            variantName?: string;
            status?: string;
        };
        AddVariantRequest: {
            sku: string;
            variantName: string;
        };
        ApiResponseListVariantView: {
            success?: boolean;
            data?: components["schemas"]["VariantView"][];
            message?: string;
            errorCode?: string;
            /** Format: date-time */
            timestamp?: string;
        };
        DefineProductRequest: {
            globalCode: string;
            name: string;
            /** @enum {string} */
            nature: "TANGIBLE" | "INTANGIBLE";
            /** @enum {string} */
            articleKind?: "RAW_MATERIAL" | "SEMI_FINISHED" | "FINISHED";
            /** Format: uuid */
            defaultUomId: string;
            shortDescription?: string;
        };
        ApiResponseListProductView: {
            success?: boolean;
            data?: components["schemas"]["ProductView"][];
            message?: string;
            errorCode?: string;
            /** Format: date-time */
            timestamp?: string;
        };
        GenealogyRequest: {
            /** Format: uuid */
            productionOrderId: string;
            /** Format: uuid */
            inputLotId: string;
            /** Format: uuid */
            outputLotId: string;
            inputQuantity: number;
            /** Format: uuid */
            inputUomId: string;
        };
        ApiResponseLotView: {
            success?: boolean;
            data?: components["schemas"]["LotView"];
            message?: string;
            errorCode?: string;
            /** Format: date-time */
            timestamp?: string;
        };
        LotView: {
            /** Format: uuid */
            id?: string;
            /** Format: uuid */
            organizationProductId?: string;
            lotNumber?: string;
            qualityStatus?: string;
            inventoryStatus?: string;
        };
        LotRequest: {
            /** Format: uuid */
            organizationProductId: string;
            lotNumber: string;
            /** Format: date-time */
            receivedAt?: string;
        };
        CreateUomRequest: {
            code: string;
            name: string;
            symbol?: string;
            dimension: string;
            baseFactor?: number;
        };
        ApiResponseListUomView: {
            success?: boolean;
            data?: components["schemas"]["UomView"][];
            message?: string;
            errorCode?: string;
            /** Format: date-time */
            timestamp?: string;
        };
        ApiResponseLocationView: {
            success?: boolean;
            data?: components["schemas"]["LocationView"];
            message?: string;
            errorCode?: string;
            /** Format: date-time */
            timestamp?: string;
        };
        LocationView: {
            /** Format: uuid */
            id?: string;
            /** Format: uuid */
            warehouseId?: string;
            /** Format: uuid */
            parentLocationId?: string;
            code?: string;
            name?: string;
            /** @enum {string} */
            locationType?: "ZONE" | "AISLE" | "RACK" | "SHELF" | "BIN" | "DOCK" | "STAGING";
            status?: string;
        };
        LocationRequest: {
            /** Format: uuid */
            parentLocationId?: string;
            code: string;
            name: string;
            /** @enum {string} */
            locationType: "ZONE" | "AISLE" | "RACK" | "SHELF" | "BIN" | "DOCK" | "STAGING";
        };
        ApiResponseListLocationView: {
            success?: boolean;
            data?: components["schemas"]["LocationView"][];
            message?: string;
            errorCode?: string;
            /** Format: date-time */
            timestamp?: string;
        };
        ApiResponseWarehouseView: {
            success?: boolean;
            data?: components["schemas"]["WarehouseView"];
            message?: string;
            errorCode?: string;
            /** Format: date-time */
            timestamp?: string;
        };
        ApiResponseSalesReturnResponse: {
            success?: boolean;
            data?: components["schemas"]["SalesReturnResponse"];
            message?: string;
            errorCode?: string;
            /** Format: date-time */
            timestamp?: string;
        };
        SalesReturnResponse: {
            /** Format: uuid */
            id?: string;
            /** Format: uuid */
            salesOrderId?: string;
            /** Format: uuid */
            agencyId?: string;
            /** Format: uuid */
            customerThirdPartyId?: string;
            currency?: string;
            totalQuantity?: number;
            creditAmount?: number;
            reason?: string;
            /** Format: date-time */
            returnedAt?: string;
            lines?: components["schemas"]["Line"][];
        };
        Line: {
            /** Format: uuid */
            productId?: string;
            quantity?: number;
            unitCost?: number;
        };
        RegisterSalesReturnRequest: {
            lines: components["schemas"]["Line"][];
            reason?: string;
        };
        ApiResponseListSalesOrderResponse: {
            success?: boolean;
            data?: components["schemas"]["SalesOrderResponse"][];
            message?: string;
            errorCode?: string;
            /** Format: date-time */
            timestamp?: string;
        };
        ApiResponseStockMovementResponse: {
            success?: boolean;
            data?: components["schemas"]["StockMovementResponse"];
            message?: string;
            errorCode?: string;
            /** Format: date-time */
            timestamp?: string;
        };
        StockMovementResponse: {
            /** Format: uuid */
            id?: string;
            /** Format: uuid */
            organizationId?: string;
            /** Format: uuid */
            agencyId?: string;
            /** Format: uuid */
            productId?: string;
            movementType?: string;
            quantity?: number;
            unitCost?: number;
            currency?: string;
            /** Format: uuid */
            thirdPartyId?: string;
            /** Format: uuid */
            counterpartyAgencyId?: string;
            referenceType?: string;
            /** Format: uuid */
            referenceId?: string;
            referenceNumber?: string;
            /** Format: date-time */
            occurredAt?: string;
            /** Format: date-time */
            expiresAt?: string;
        };
        IssueToCustomerRequest: {
            /** Format: uuid */
            organizationId: string;
            /** Format: uuid */
            agencyId: string;
            /** Format: uuid */
            productId: string;
            quantity: number;
            /** Format: uuid */
            customerThirdPartyId?: string;
            /** Format: uuid */
            reservationId?: string;
            referenceType?: string;
            /** Format: uuid */
            referenceId?: string;
            referenceNumber: string;
        };
        RecordMovementRequest: {
            /** Format: uuid */
            organizationId: string;
            /** Format: uuid */
            agencyId: string;
            /** Format: uuid */
            productId: string;
            /** @enum {string} */
            movementType: "RECEIPT" | "RETURN_IN" | "TRANSFER_IN" | "TRANSFORM_IN" | "PRODUCTION_RECEIPT" | "ADJUSTMENT_IN" | "ISSUE" | "SCRAP" | "TRANSFER_OUT" | "TRANSFORM_OUT" | "PRODUCTION_ISSUE" | "ADJUSTMENT_OUT";
            quantity: number;
            unitCost?: number;
            currency?: string;
            /** Format: uuid */
            thirdPartyId?: string;
            referenceType?: string;
            /** Format: uuid */
            referenceId?: string;
            referenceNumber: string;
        };
        ReceiveFromSupplierRequest: {
            /** Format: uuid */
            organizationId: string;
            /** Format: uuid */
            agencyId: string;
            /** Format: uuid */
            productId: string;
            quantity: number;
            unitCost?: number;
            currency?: string;
            /** Format: uuid */
            supplierThirdPartyId?: string;
            referenceType?: string;
            /** Format: uuid */
            referenceId?: string;
            referenceNumber: string;
            /** Format: date-time */
            expiresAt?: string;
        };
        ApiResponseStockReservationResponse: {
            success?: boolean;
            data?: components["schemas"]["StockReservationResponse"];
            message?: string;
            errorCode?: string;
            /** Format: date-time */
            timestamp?: string;
        };
        StockReservationResponse: {
            /** Format: uuid */
            id?: string;
            /** Format: uuid */
            organizationId?: string;
            /** Format: uuid */
            agencyId?: string;
            /** Format: uuid */
            productId?: string;
            reservationType?: string;
            referenceType?: string;
            /** Format: uuid */
            referenceId?: string;
            reservedQuantity?: number;
            consumedQuantity?: number;
            remainingQuantity?: number;
            status?: string;
            /** Format: date-time */
            expiresAt?: string;
        };
        ReserveStockRequest: {
            /** Format: uuid */
            organizationId: string;
            /** Format: uuid */
            agencyId: string;
            /** Format: uuid */
            productId: string;
            /** @enum {string} */
            reservationType: "SALES_ORDER" | "TRANSFER" | "PRODUCTION_ORDER" | "QUALITY_HOLD" | "MANUAL";
            referenceType?: string;
            /** Format: uuid */
            referenceId?: string;
            quantity: number;
            /** Format: date-time */
            expiresAt?: string;
        };
        ApiResponseStockTransferResponse: {
            success?: boolean;
            data?: components["schemas"]["StockTransferResponse"];
            message?: string;
            errorCode?: string;
            /** Format: date-time */
            timestamp?: string;
        };
        StockTransferResponse: {
            /** Format: uuid */
            id?: string;
            /** Format: uuid */
            organizationId?: string;
            /** Format: uuid */
            sourceAgencyId?: string;
            /** Format: uuid */
            targetAgencyId?: string;
            /** Format: uuid */
            productId?: string;
            quantity?: number;
            referenceNumber?: string;
            status?: string;
            /** Format: date-time */
            createdAt?: string;
            /** Format: date-time */
            updatedAt?: string;
            /** Format: uuid */
            createdByUserId?: string;
            createdByName?: string;
            receivedQuantity?: number;
            discrepancyNote?: string;
        };
        AmendTransferRequest: {
            quantity: number;
        };
        ReceiveTransferRequest: {
            countedQuantity?: number;
            note?: string;
        };
        RequestTransferRequest: {
            /** Format: uuid */
            organizationId: string;
            /** Format: uuid */
            sourceAgencyId: string;
            /** Format: uuid */
            targetAgencyId: string;
            /** Format: uuid */
            productId: string;
            quantity: number;
            referenceNumber?: string;
        };
        ApiResponseListStockTransferResponse: {
            success?: boolean;
            data?: components["schemas"]["StockTransferResponse"][];
            message?: string;
            errorCode?: string;
            /** Format: date-time */
            timestamp?: string;
        };
        ApiResponseStockTransformationResponse: {
            success?: boolean;
            data?: components["schemas"]["StockTransformationResponse"];
            message?: string;
            errorCode?: string;
            /** Format: date-time */
            timestamp?: string;
        };
        StockTransformationResponse: {
            /** Format: uuid */
            id?: string;
            /** Format: uuid */
            organizationId?: string;
            /** Format: uuid */
            agencyId?: string;
            referenceNumber?: string;
            status?: string;
            /** Format: date-time */
            occurredAt?: string;
            inputs?: components["schemas"]["Line"][];
            outputs?: components["schemas"]["Line"][];
        };
        TransformStockRequest: {
            /** Format: uuid */
            organizationId: string;
            /** Format: uuid */
            agencyId: string;
            referenceNumber: string;
            inputs: components["schemas"]["TransformationLineRequest"][];
            outputs: components["schemas"]["TransformationLineRequest"][];
        };
        TransformationLineRequest: {
            /** Format: uuid */
            productId: string;
            quantity: number;
            costWeight?: number;
        };
        ApiResponseListStockTransformationResponse: {
            success?: boolean;
            data?: components["schemas"]["StockTransformationResponse"][];
            message?: string;
            errorCode?: string;
            /** Format: date-time */
            timestamp?: string;
        };
        ApiResponseCsvImportReport: {
            success?: boolean;
            data?: components["schemas"]["CsvImportReport"];
            message?: string;
            errorCode?: string;
            /** Format: date-time */
            timestamp?: string;
        };
        CsvImportReport: {
            /** Format: int32 */
            total?: number;
            /** Format: int32 */
            created?: number;
            /** Format: int32 */
            updated?: number;
            errors?: components["schemas"]["CsvRowError"][];
        };
        CsvRowError: {
            /** Format: int32 */
            line?: number;
            matricule?: string;
            message?: string;
        };
        CsvImportRequest: {
            csv?: string;
        };
        ApiResponsePayrollEmployeeResponse: {
            success?: boolean;
            data?: components["schemas"]["PayrollEmployeeResponse"];
            message?: string;
            errorCode?: string;
            /** Format: date-time */
            timestamp?: string;
        };
        PayrollEmployeeResponse: {
            /** Format: uuid */
            id?: string;
            /** Format: uuid */
            organizationId?: string;
            /** Format: uuid */
            agencyId?: string;
            /** Format: uuid */
            actorId?: string;
            matricule?: string;
            displayName?: string;
            email?: string;
            socialSecurityNo?: string;
            /** Format: int32 */
            categorie?: number;
            echelon?: string;
            departmentCode?: string;
            /** Format: date */
            hireDate?: string;
            /** Format: date */
            departureDate?: string;
            maritalStatus?: string;
            /** Format: int32 */
            dependentChildren?: number;
            baseSalary?: number;
            benefitsInKind?: number;
            position?: string;
            paymentChannel?: string;
            accountRef?: string;
            active?: boolean;
        };
        UpsertPayrollEmployeeRequest: {
            /** Format: uuid */
            organizationId?: string;
            /** Format: uuid */
            agencyId?: string;
            matricule?: string;
            displayName?: string;
            email?: string;
            socialSecurityNo?: string;
            /** Format: int32 */
            categorie?: number;
            echelon?: string;
            departmentCode?: string;
            /** Format: date */
            hireDate?: string;
            maritalStatus?: string;
            /** Format: int32 */
            dependentChildren?: number;
            baseSalary?: number;
            benefitsInKind?: number;
            position?: string;
            paymentChannel?: string;
            accountRef?: string;
        };
        ApiResponseListPayrollEmployeeResponse: {
            success?: boolean;
            data?: components["schemas"]["PayrollEmployeeResponse"][];
            message?: string;
            errorCode?: string;
            /** Format: date-time */
            timestamp?: string;
        };
        ApiResponseActorResponse: {
            success?: boolean;
            data?: components["schemas"]["ActorResponse"];
            message?: string;
            errorCode?: string;
            /** Format: date-time */
            timestamp?: string;
        };
        ActorResponse: {
            /** Format: uuid */
            id?: string;
            /** Format: uuid */
            tenantId?: string;
            /** Format: uuid */
            organizationId?: string;
            firstName?: string;
            lastName?: string;
            name?: string;
            displayName?: string;
            phoneNumber?: string;
            email?: string;
            description?: string;
            type?: string;
            gender?: string;
            photoUri?: string;
            /** Format: uuid */
            photoId?: string;
            nationality?: string;
            /** Format: date */
            birthDate?: string;
            profession?: string;
            biography?: string;
            addresses?: string[];
            contacts?: string[];
            /** Format: date-time */
            createdAt?: string;
            /** Format: date-time */
            updatedAt?: string;
            /** Format: date-time */
            deletedAt?: string;
        };
        UpdateActorRequest: {
            firstName?: string;
            lastName?: string;
            phoneNumber?: string;
            photoUri?: string;
            /** Format: uuid */
            photoId?: string;
        };
        BusinessActorRequest: {
            code?: string;
            isIndividual?: boolean;
            isAvailable?: boolean;
            isVerified?: boolean;
            isActive?: boolean;
            type?: string;
            role?: string;
            qualifications?: string[];
            paymentMethods?: string[];
            addresses?: string[];
            biography?: string;
            name: string;
            businessId?: string;
            niu?: string;
            tradeRegistryNumber?: string;
            website?: string;
            contactPhone?: string;
            privateAddress?: string;
            businessAddress?: string;
            businessProfile?: string;
        };
        UpdateEmployeeMembershipRequest: {
            /** Format: uuid */
            roleId?: string;
            /** Format: uuid */
            agencyId?: string;
            firstName?: string;
            lastName?: string;
            jobTitle?: string;
            department?: string;
            phoneNumber?: string;
            employmentType?: string;
            photoUri?: string;
            /** Format: uuid */
            photoId?: string;
        };
        ApiResponseOperationalSiteProfileResponse: {
            success?: boolean;
            data?: components["schemas"]["OperationalSiteProfileResponse"];
            message?: string;
            errorCode?: string;
            /** Format: date-time */
            timestamp?: string;
        };
        OperationalSiteProfileResponse: {
            /** Format: uuid */
            id?: string;
            /** Format: uuid */
            organizationId?: string;
            /** Format: uuid */
            agencyId?: string;
            siteCategory?: string;
            operatingModel?: string;
            openingStatus?: string;
            cashEnabled?: boolean;
            warehouseEnabled?: boolean;
            maintenanceEnabled?: boolean;
            inventoryEnabled?: boolean;
            documentComplianceRequired?: boolean;
            /** Format: uuid */
            defaultPhysicalSpaceId?: string;
            readinessNotes?: string;
            /** Format: date-time */
            commissionedAt?: string;
        };
        UpsertOperationalSiteProfileRequest: {
            siteCategory: string;
            operatingModel: string;
            openingStatus: string;
            cashEnabled?: boolean;
            warehouseEnabled?: boolean;
            maintenanceEnabled?: boolean;
            inventoryEnabled?: boolean;
            documentComplianceRequired?: boolean;
            /** Format: uuid */
            defaultPhysicalSpaceId?: string;
            readinessNotes?: string;
            /** Format: date-time */
            commissionedAt?: string;
        };
        CapacityRequest: {
            totalCapacity: number;
        };
        FacilityRequest: {
            /** @enum {string} */
            facilityType: "WAREHOUSE" | "OFFICE" | "PRODUCTION_FLOOR" | "COLD_ROOM" | "YARD" | "RETAIL_SPACE" | "MEETING_ROOM";
        };
        HumanRequest: {
            /** @enum {string} */
            employmentType: "PERMANENT" | "CONTRACT" | "TEMPORARY" | "FREELANCE" | "INTERN";
        };
        PositionRequest: {
            latitude: number;
            longitude: number;
        };
        CategorizeProductRequest: {
            /** Format: uuid */
            categoryId?: string;
        };
        DescribeProductRequest: {
            shortDescription?: string;
        };
        ApiResponseDigitalProductDetails: {
            success?: boolean;
            data?: components["schemas"]["DigitalProductDetails"];
            message?: string;
            errorCode?: string;
            /** Format: date-time */
            timestamp?: string;
        };
        DigitalProductDetails: {
            /** Format: uuid */
            productId?: string;
            fileFormat?: string;
            currentVersion?: string;
            /** Format: int64 */
            fileSizeBytes?: number;
            checksumAlgorithm?: string;
            checksum?: string;
            /** Format: int32 */
            downloadLimit?: number;
            streamingAllowed?: boolean;
            offlineUseAllowed?: boolean;
            platformRequirements?: string;
        };
        DigitalDetailsRequest: {
            fileFormat: string;
            currentVersion: string;
            /** Format: int64 */
            fileSizeBytes?: number;
            checksumAlgorithm?: string;
            checksum?: string;
            /** Format: int32 */
            downloadLimit?: number;
            streamingAllowed?: boolean;
            offlineUseAllowed?: boolean;
            platformRequirements?: string;
        };
        ApiResponseIntangibleDetails: {
            success?: boolean;
            data?: components["schemas"]["IntangibleDetails"];
            message?: string;
            errorCode?: string;
            /** Format: date-time */
            timestamp?: string;
        };
        IntangibleDetails: {
            /** Format: uuid */
            productId?: string;
            /** @enum {string} */
            deliveryMode?: "DOWNLOAD" | "STREAMING" | "ACCESS_GRANT" | "ACTIVATION_CODE" | "API_ACCESS" | "SCHEDULED_SERVICE" | "EMAIL";
            /** @enum {string} */
            accessMode?: "ONLINE" | "OFFLINE" | "HYBRID";
            /** Format: int64 */
            validityPeriodSeconds?: number;
            usageLimit?: number;
            /** Format: uuid */
            usageUnitId?: string;
            /** Format: int32 */
            maximumConcurrentUsers?: number;
            activationRequired?: boolean;
            regionRestricted?: boolean;
        };
        IntangibleDetailsRequest: {
            /** @enum {string} */
            deliveryMode: "DOWNLOAD" | "STREAMING" | "ACCESS_GRANT" | "ACTIVATION_CODE" | "API_ACCESS" | "SCHEDULED_SERVICE" | "EMAIL";
            /** @enum {string} */
            accessMode: "ONLINE" | "OFFLINE" | "HYBRID";
        };
        ApiResponseSubscriptionProductDetails: {
            success?: boolean;
            data?: components["schemas"]["SubscriptionProductDetails"];
            message?: string;
            errorCode?: string;
            /** Format: date-time */
            timestamp?: string;
        };
        SubscriptionProductDetails: {
            /** Format: uuid */
            productId?: string;
            /** @enum {string} */
            billingPeriod?: "DAY" | "WEEK" | "MONTH" | "QUARTER" | "SEMESTER" | "YEAR";
            /** Format: int32 */
            billingInterval?: number;
            autoRenew?: boolean;
            /** Format: int64 */
            trialPeriodSeconds?: number;
            /** Format: int64 */
            gracePeriodSeconds?: number;
            /** Format: int32 */
            seatLimit?: number;
            usageQuota?: number;
            /** @enum {string} */
            cancellationMode?: "IMMEDIATE" | "END_OF_PERIOD" | "ANNIVERSARY";
            seatLimited?: boolean;
        };
        SubscriptionDetailsRequest: {
            /** @enum {string} */
            billingPeriod: "DAY" | "WEEK" | "MONTH" | "QUARTER" | "SEMESTER" | "YEAR";
            /** Format: int32 */
            billingInterval?: number;
            autoRenew?: boolean;
            /** Format: int64 */
            trialPeriodSeconds?: number;
            /** Format: int64 */
            gracePeriodSeconds?: number;
            /** Format: int32 */
            seatLimit?: number;
            usageQuota?: number;
            /** @enum {string} */
            cancellationMode: "IMMEDIATE" | "END_OF_PERIOD" | "ANNIVERSARY";
        };
        ApiResponseTangibleDetails: {
            success?: boolean;
            data?: components["schemas"]["TangibleDetails"];
            message?: string;
            errorCode?: string;
            /** Format: date-time */
            timestamp?: string;
        };
        TangibleDetails: {
            /** Format: uuid */
            productId?: string;
            netWeight?: number;
            grossWeight?: number;
            /** Format: uuid */
            weightUomId?: string;
            length?: number;
            width?: number;
            height?: number;
            /** Format: uuid */
            dimensionUomId?: string;
            countryOfOrigin?: string;
            /** Format: int64 */
            shelfLifeSeconds?: number;
            /** @enum {string} */
            perishabilityType?: "NONE" | "PERISHABLE" | "HIGHLY_PERISHABLE";
            hazardousMaterial?: boolean;
            recyclable?: boolean;
        };
        TangibleDetailsRequest: {
            netWeight?: number;
            grossWeight?: number;
            /** Format: uuid */
            weightUomId?: string;
            length?: number;
            width?: number;
            height?: number;
            /** Format: uuid */
            dimensionUomId?: string;
            countryOfOrigin?: string;
            /** Format: int64 */
            shelfLifeSeconds?: number;
            /** @enum {string} */
            perishabilityType?: "NONE" | "PERISHABLE" | "HIGHLY_PERISHABLE";
            hazardousMaterial?: boolean;
            recyclable?: boolean;
        };
        ApiResponseVirtualCreditProductDetails: {
            success?: boolean;
            data?: components["schemas"]["VirtualCreditProductDetails"];
            message?: string;
            errorCode?: string;
            /** Format: date-time */
            timestamp?: string;
        };
        VirtualCreditProductDetails: {
            /** Format: uuid */
            productId?: string;
            /** Format: uuid */
            issuerId?: string;
            denomination?: string;
            faceValue?: number;
            transferable?: boolean;
            divisible?: boolean;
            /** @enum {string} */
            expiryPolicy?: "NEVER" | "FIXED_DATE" | "ROLLING_WINDOW" | "END_OF_PERIOD";
        };
        VirtualCreditDetailsRequest: {
            /** Format: uuid */
            issuerId: string;
            denomination: string;
            faceValue?: number;
            transferable?: boolean;
            divisible?: boolean;
            /** @enum {string} */
            expiryPolicy: "NEVER" | "FIXED_DATE" | "ROLLING_WINDOW" | "END_OF_PERIOD";
        };
        UpdateProductRequest: {
            name: string;
            globalCode?: string;
            shortDescription?: string;
            longDescription?: string;
            /** Format: uuid */
            defaultUomId?: string;
            /** Format: date */
            launchDate?: string;
            /** Format: date */
            discontinueDate?: string;
        };
        GeoRequest: {
            latitude: number;
            longitude: number;
        };
        ApiResponseProductLocationResponse: {
            success?: boolean;
            data?: components["schemas"]["ProductLocationResponse"];
            message?: string;
            errorCode?: string;
            /** Format: date-time */
            timestamp?: string;
        };
        ProductLocationResponse: {
            /** Format: uuid */
            productId?: string;
            /** Format: uuid */
            locationId?: string;
            locationLabel?: string;
            /** Format: date-time */
            updatedAt?: string;
        };
        SetProductLocationRequest: {
            /** Format: uuid */
            organizationId: string;
            /** Format: uuid */
            agencyId: string;
            /** Format: uuid */
            productId: string;
            /** Format: uuid */
            locationId?: string;
            locationLabel: string;
        };
        ApiResponseListProductLocationResponse: {
            success?: boolean;
            data?: components["schemas"]["ProductLocationResponse"][];
            message?: string;
            errorCode?: string;
            /** Format: date-time */
            timestamp?: string;
        };
        ApiResponseDataSourceResponse: {
            success?: boolean;
            data?: components["schemas"]["DataSourceResponse"];
            message?: string;
            errorCode?: string;
            /** Format: date-time */
            timestamp?: string;
        };
        DataSourceResponse: {
            source?: string;
        };
        DataSourceRequest: {
            source?: string;
        };
        DeactivateRequest: {
            /** Format: date */
            departureDate?: string;
        };
        ApiResponseAppBusinessSettingsResponse: {
            success?: boolean;
            data?: components["schemas"]["AppBusinessSettingsResponse"];
            message?: string;
            errorCode?: string;
            /** Format: date-time */
            timestamp?: string;
        };
        AppBusinessSettingsResponse: {
            /** Format: uuid */
            id?: string;
            /** Format: uuid */
            tenantId?: string;
            /** Format: uuid */
            organizationId?: string;
            /** Format: uuid */
            agencyId?: string;
            negotiateSellingPrice?: boolean;
            sellingPriceIncludeVat?: boolean;
            authorizeExceptionalDiscount?: boolean;
            grantableDiscountRate?: number;
            printLogo?: boolean;
            paperFormat?: string;
            /** Format: int32 */
            lengthOfVatInvoiceNumber?: number;
            prefixOfVatInvoiceNumber?: string;
            lowStockAlert?: boolean;
            preventiveMaintenanceAlert?: boolean;
            defaultCurrency?: string;
            legalIdentity?: string;
            taxIdentifier?: string;
            requireSalesOrderApproval?: boolean;
            requireReturnApproval?: boolean;
        };
        UpdateAppBusinessSettingsRequest: {
            /** Format: uuid */
            agencyId?: string;
            negotiateSellingPrice?: boolean;
            sellingPriceIncludeVat?: boolean;
            authorizeExceptionalDiscount?: boolean;
            grantableDiscountRate?: number;
            printLogo?: boolean;
            paperFormat: string;
            /** Format: int32 */
            lengthOfVatInvoiceNumber?: number;
            prefixOfVatInvoiceNumber: string;
            lowStockAlert?: boolean;
            preventiveMaintenanceAlert?: boolean;
            defaultCurrency?: string;
            legalIdentity?: string;
            taxIdentifier?: string;
            requireSalesOrderApproval?: boolean;
            requireReturnApproval?: boolean;
        };
    };
    responses: never;
    parameters: never;
    requestBodies: never;
    headers: never;
    pathItems: never;
}
export type $defs = Record<string, never>;
export interface operations {
    getAgencyOptions_2: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                agencyId: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["ApiResponseAppBusinessSettingsResponse"];
                };
            };
        };
    };
    updateAgencyOptions_2: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                agencyId: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["UpdateAppBusinessSettingsRequest"];
            };
        };
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["ApiResponseAppBusinessSettingsResponse"];
                };
            };
        };
    };
    get_7: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                payrollEmployeeId: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["ApiResponsePayrollEmployeeResponse"];
                };
            };
        };
    };
    update_7: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                payrollEmployeeId: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["UpsertPayrollEmployeeRequest"];
            };
        };
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["ApiResponsePayrollEmployeeResponse"];
                };
            };
        };
    };
    deactivate: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                payrollEmployeeId: string;
            };
            cookie?: never;
        };
        requestBody?: {
            content: {
                "application/json": components["schemas"]["DeactivateRequest"];
            };
        };
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["ApiResponsePayrollEmployeeResponse"];
                };
            };
        };
    };
    getDataSource: {
        parameters: {
            query: {
                organizationId: string;
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["ApiResponseDataSourceResponse"];
                };
            };
        };
    };
    setDataSource: {
        parameters: {
            query: {
                organizationId: string;
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["DataSourceRequest"];
            };
        };
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["ApiResponseDataSourceResponse"];
                };
            };
        };
    };
    list: {
        parameters: {
            query: {
                organizationId: string;
                agencyId: string;
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["ApiResponseListProductLocationResponse"];
                };
            };
        };
    };
    upsert: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["SetProductLocationRequest"];
            };
        };
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["ApiResponseProductLocationResponse"];
                };
            };
        };
    };
    geolocate: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["GeoRequest"];
            };
        };
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["ApiResponseWarehouseView"];
                };
            };
        };
    };
    get_9: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                productId: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["ApiResponseProductView"];
                };
            };
        };
    };
    rename: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                productId: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["UpdateProductRequest"];
            };
        };
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["ApiResponseProductView"];
                };
            };
        };
    };
    setVirtualCredit: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                productId: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["VirtualCreditDetailsRequest"];
            };
        };
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["ApiResponseVirtualCreditProductDetails"];
                };
            };
        };
    };
    getTangible: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                productId: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["ApiResponseTangibleDetails"];
                };
            };
        };
    };
    setTangible: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                productId: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["TangibleDetailsRequest"];
            };
        };
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["ApiResponseTangibleDetails"];
                };
            };
        };
    };
    setSubscription: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                productId: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["SubscriptionDetailsRequest"];
            };
        };
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["ApiResponseSubscriptionProductDetails"];
                };
            };
        };
    };
    getIntangible: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                productId: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["ApiResponseIntangibleDetails"];
                };
            };
        };
    };
    setIntangible: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                productId: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["IntangibleDetailsRequest"];
            };
        };
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["ApiResponseIntangibleDetails"];
                };
            };
        };
    };
    setDigital: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                productId: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["DigitalDetailsRequest"];
            };
        };
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["ApiResponseDigitalProductDetails"];
                };
            };
        };
    };
    describe: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                productId: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["DescribeProductRequest"];
            };
        };
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["ApiResponseProductView"];
                };
            };
        };
    };
    categorize: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                productId: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["CategorizeProductRequest"];
            };
        };
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["ApiResponseProductView"];
                };
            };
        };
    };
    reportPosition: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["PositionRequest"];
            };
        };
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["ApiResponseResourceView"];
                };
            };
        };
    };
    setHuman: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["HumanRequest"];
            };
        };
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["ApiResponseObject"];
                };
            };
        };
    };
    setFacility: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["FacilityRequest"];
            };
        };
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["ApiResponseObject"];
                };
            };
        };
    };
    setCapacity: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["CapacityRequest"];
            };
        };
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["ApiResponseObject"];
                };
            };
        };
    };
    getSiteProfile: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                organizationId: string;
                agencyId: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["ApiResponseOperationalSiteProfileResponse"];
                };
            };
        };
    };
    upsertSiteProfile: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                organizationId: string;
                agencyId: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["UpsertOperationalSiteProfileRequest"];
            };
        };
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["ApiResponseOperationalSiteProfileResponse"];
                };
            };
        };
    };
    updateEmployee_1: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                membershipId: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["UpdateEmployeeMembershipRequest"];
            };
        };
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["ApiResponseEmployeeMembershipResponse"];
                };
            };
        };
    };
    removeEmployee: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                membershipId: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["ApiResponseVoid"];
                };
            };
        };
    };
    getMyBusinessActorProfile: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["ApiResponseBusinessActorResponse"];
                };
            };
        };
    };
    updateMyBusinessActorProfile: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["BusinessActorRequest"];
            };
        };
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["ApiResponseBusinessActorResponse"];
                };
            };
        };
    };
    updateMyIdentity: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["UpdateActorRequest"];
            };
        };
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["ApiResponseActorResponse"];
                };
            };
        };
    };
    list_19: {
        parameters: {
            query: {
                organizationId: string;
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["ApiResponseListPayrollEmployeeResponse"];
                };
            };
        };
    };
    create_14: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["UpsertPayrollEmployeeRequest"];
            };
        };
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["ApiResponsePayrollEmployeeResponse"];
                };
            };
        };
    };
    importCsv: {
        parameters: {
            query: {
                organizationId: string;
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["CsvImportRequest"];
            };
        };
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["ApiResponseCsvImportReport"];
                };
            };
        };
    };
    listByOrganization_2: {
        parameters: {
            query: {
                organizationId: string;
                prospect?: boolean;
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["ApiResponseListThirdPartyResponse"];
                };
            };
        };
    };
    create_21: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["CreateCommercialThirdPartyRequest"];
            };
        };
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["ApiResponseThirdPartyResponse"];
                };
            };
        };
    };
    recomputeScore: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                thirdPartyId: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["ApiResponseThirdPartyResponse"];
                };
            };
        };
    };
    resendCredentials: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                thirdPartyId: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["ApiResponseVoid"];
                };
            };
        };
    };
    listBankAccounts_1: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                thirdPartyId: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["ApiResponseListThirdPartyBankAccountResponse"];
                };
            };
        };
    };
    addBankAccount: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                thirdPartyId: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["ThirdPartyBankAccountRequest"];
            };
        };
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["ApiResponseThirdPartyBankAccountResponse"];
                };
            };
        };
    };
    list_25: {
        parameters: {
            query: {
                organizationId: string;
                agencyId: string;
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["ApiResponseListStockTransformationResponse"];
                };
            };
        };
    };
    transform: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["TransformStockRequest"];
            };
        };
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["ApiResponseStockTransformationResponse"];
                };
            };
        };
    };
    list_26: {
        parameters: {
            query: {
                organizationId: string;
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["ApiResponseListStockTransferResponse"];
                };
            };
        };
    };
    request: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["RequestTransferRequest"];
            };
        };
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["ApiResponseStockTransferResponse"];
                };
            };
        };
    };
    ship: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                transferId: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["ApiResponseStockTransferResponse"];
                };
            };
        };
    };
    receive: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                transferId: string;
            };
            cookie?: never;
        };
        requestBody?: {
            content: {
                "application/json": components["schemas"]["ReceiveTransferRequest"];
            };
        };
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["ApiResponseStockTransferResponse"];
                };
            };
        };
    };
    cancel_2: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                transferId: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["ApiResponseStockTransferResponse"];
                };
            };
        };
    };
    amend: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                transferId: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["AmendTransferRequest"];
            };
        };
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["ApiResponseStockTransferResponse"];
                };
            };
        };
    };
    reserve: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["ReserveStockRequest"];
            };
        };
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["ApiResponseStockReservationResponse"];
                };
            };
        };
    };
    release: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                reservationId: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["ApiResponseStockReservationResponse"];
                };
            };
        };
    };
    receive_1: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["ReceiveFromSupplierRequest"];
            };
        };
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["ApiResponseStockMovementResponse"];
                };
            };
        };
    };
    listMovements: {
        parameters: {
            query: {
                organizationId: string;
                agencyId: string;
                productId: string;
                page?: number;
                size?: number;
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["ApiResponseObject"];
                };
            };
        };
    };
    record: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["RecordMovementRequest"];
            };
        };
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["ApiResponseStockMovementResponse"];
                };
            };
        };
    };
    issue_1: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["IssueToCustomerRequest"];
            };
        };
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["ApiResponseStockMovementResponse"];
                };
            };
        };
    };
    listOrders: {
        parameters: {
            query: {
                organizationId: string;
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["ApiResponseListSalesOrderResponse"];
                };
            };
        };
    };
    createOrder: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["CreateSalesOrderRequest"];
            };
        };
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["ApiResponseSalesOrderResponse"];
                };
            };
        };
    };
    registerReturn_1: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                orderId: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["RegisterSalesReturnRequest"];
            };
        };
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["ApiResponseSalesReturnResponse"];
                };
            };
        };
    };
    confirmOrder: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                orderId: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["ApiResponseSalesOrderResponse"];
                };
            };
        };
    };
    cancelOrder: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                orderId: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["ApiResponseSalesOrderResponse"];
                };
            };
        };
    };
    list_32: {
        parameters: {
            query: {
                organizationId: string;
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["ApiResponseListWarehouseView"];
                };
            };
        };
    };
    create_31: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["CreateRequest"];
            };
        };
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["ApiResponseWarehouseView"];
                };
            };
        };
    };
    listLocations: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                warehouseId: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["ApiResponseListLocationView"];
                };
            };
        };
    };
    addLocation: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                warehouseId: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["LocationRequest"];
            };
        };
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["ApiResponseLocationView"];
                };
            };
        };
    };
    list_33: {
        parameters: {
            query?: {
                dimension?: string;
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["ApiResponseListUomView"];
                };
            };
        };
    };
    create_32: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["CreateUomRequest"];
            };
        };
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["ApiResponseUomView"];
                };
            };
        };
    };
    createLot: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["LotRequest"];
            };
        };
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["ApiResponseLotView"];
                };
            };
        };
    };
    release_1: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                lotId: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["ApiResponseLotView"];
                };
            };
        };
    };
    quarantine: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                lotId: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["ApiResponseLotView"];
                };
            };
        };
    };
    link: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["GenealogyRequest"];
            };
        };
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["ApiResponseUUID"];
                };
            };
        };
    };
    list_35: {
        parameters: {
            query?: {
                kind?: "RAW_MATERIAL" | "SEMI_FINISHED" | "FINISHED";
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["ApiResponseListProductView"];
                };
            };
        };
    };
    define: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["DefineProductRequest"];
            };
        };
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["ApiResponseProductView"];
                };
            };
        };
    };
    listVariants: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                productId: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["ApiResponseListVariantView"];
                };
            };
        };
    };
    addVariant: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                productId: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["AddVariantRequest"];
            };
        };
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["ApiResponseVariantView"];
                };
            };
        };
    };
    addIdentifier: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                productId: string;
                variantId: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["AddIdentifierRequest"];
            };
        };
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["ApiResponseIdentifierView"];
                };
            };
        };
    };
    suspend_2: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                productId: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["ApiResponseProductView"];
                };
            };
        };
    };
    retire: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                productId: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["ApiResponseProductView"];
                };
            };
        };
    };
    listMedia: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                productId: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["ApiResponseListMediaView"];
                };
            };
        };
    };
    attachMedia: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                productId: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["MediaRequest"];
            };
        };
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["ApiResponseMediaView"];
                };
            };
        };
    };
    reorderMedia: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                productId: string;
                mediaId: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["ReorderRequest"];
            };
        };
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["ApiResponseMediaView"];
                };
            };
        };
    };
    makePrimary: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                productId: string;
                mediaId: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["ApiResponseMediaView"];
                };
            };
        };
    };
    listAttributes: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                productId: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["ApiResponseListAttributeView"];
                };
            };
        };
    };
    setAttribute: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                productId: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["AttributeRequest"];
            };
        };
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["ApiResponseAttributeView"];
                };
            };
        };
    };
    activate_4: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                productId: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["ApiResponseProductView"];
                };
            };
        };
    };
    create_36: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["CreateRequest"];
            };
        };
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["ApiResponseResourceView"];
                };
            };
        };
    };
    create_37: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["CreateRequest"];
            };
        };
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["ApiResponseOfferingView"];
                };
            };
        };
    };
    enableSales: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["ApiResponseOfferingView"];
                };
            };
        };
    };
    createMarket: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["MarketRequest"];
            };
        };
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["ApiResponseMarketView"];
                };
            };
        };
    };
    createDelivery: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["DeliveryRequest"];
            };
        };
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["ApiResponseDeliveryView"];
                };
            };
        };
    };
    create_38: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["CreateRequest"];
            };
        };
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["ApiResponseCatalogView"];
                };
            };
        };
    };
    addSection: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["SectionRequest"];
            };
        };
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["ApiResponseUUID"];
                };
            };
        };
    };
    publish_1: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["ApiResponseCatalogView"];
                };
            };
        };
    };
    listEntries: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["ApiResponseListEntryView"];
                };
            };
        };
    };
    addEntry: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["EntryRequest"];
            };
        };
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["ApiResponseEntryView"];
                };
            };
        };
    };
    publishEntry: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                entryId: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["ApiResponseEntryView"];
                };
            };
        };
    };
    createWallet_1: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: {
            content: {
                "application/json": components["schemas"]["CreateWalletRequest"];
            };
        };
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["ApiResponseWalletResponse"];
                };
            };
        };
    };
    listWithdrawals: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                walletId: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["ApiResponseListWalletWithdrawal"];
                };
            };
        };
    };
    withdraw: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                walletId: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["WithdrawalRequest"];
            };
        };
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["ApiResponseTransactionResponse"];
                };
            };
        };
    };
    requestWithdrawalChallenge: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                walletId: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["WithdrawalChallengeRequest"];
            };
        };
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["ApiResponsePaymentChallengeResponse"];
                };
            };
        };
    };
    transfer: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                walletId: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["TransferRequest"];
            };
        };
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["ApiResponseTransactionResponse"];
                };
            };
        };
    };
    requestTransferChallenge: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                walletId: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["TransferChallengeRequest"];
            };
        };
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["ApiResponsePaymentChallengeResponse"];
                };
            };
        };
    };
    recharge: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                walletId: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["WalletRechargeRequest"];
            };
        };
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["ApiResponseWalletRechargeResponse"];
                };
            };
        };
    };
    issueReceiveCode: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                walletId: string;
            };
            cookie?: never;
        };
        requestBody?: {
            content: {
                "application/json": components["schemas"]["ReceiveCodeRequest"];
            };
        };
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["ApiResponseReceiveCodeResponse"];
                };
            };
        };
    };
    pay_1: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                walletId: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["TransactionRequest"];
            };
        };
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["ApiResponseTransactionResponse"];
                };
            };
        };
    };
    list_39: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                walletId: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["ApiResponseListPayoutNumberResponse"];
                };
            };
        };
    };
    add: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                walletId: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["AddPayoutNumberRequest"];
            };
        };
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["ApiResponsePayoutNumberResponse"];
                };
            };
        };
    };
    withdraw_1: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                walletId: string;
                numberId: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["PayoutNumberWithdrawalRequest"];
            };
        };
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["ApiResponseTransactionResponse"];
                };
            };
        };
    };
    withdrawalChallenge: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                walletId: string;
                numberId: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["PayoutNumberChallengeRequest"];
            };
        };
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["ApiResponsePaymentChallengeResponse"];
                };
            };
        };
    };
    verify: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                walletId: string;
                numberId: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["VerifyPayoutNumberRequest"];
            };
        };
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["ApiResponsePayoutNumberResponse"];
                };
            };
        };
    };
    requestPaymentChallenge: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                walletId: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["PaymentChallengeRequest"];
            };
        };
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["ApiResponsePaymentChallengeResponse"];
                };
            };
        };
    };
    refreshRechargeOrder: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                orderId: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["ApiResponseWalletRechargeResponse"];
                };
            };
        };
    };
    myWallet: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["ApiResponseWalletResponse"];
                };
            };
        };
    };
    ensureMyWallet: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: {
            content: {
                "application/json": components["schemas"]["CreateWalletRequest"];
            };
        };
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["ApiResponseWalletResponse"];
                };
            };
        };
    };
    createAgencyWallet: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                agencyId: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["ApiResponseWalletResponse"];
                };
            };
        };
    };
    rechargeAgencyWallet: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                agencyId: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["WalletRechargeRequest"];
            };
        };
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["ApiResponseWalletRechargeResponse"];
                };
            };
        };
    };
    listOrganizations: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["ApiResponseListOrganizationResponse"];
                };
            };
        };
    };
    createOrganization: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["CreateOrganizationRequest"];
            };
        };
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["ApiResponseOrganizationResponse"];
                };
            };
        };
    };
    transferOwnership: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                organizationId: string;
                newOwnerId: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["ApiResponseOrganizationResponse"];
                };
            };
        };
    };
    suspendOrganization: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                organizationId: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["GovernanceActionRequest"];
            };
        };
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["ApiResponseOrganizationResponse"];
                };
            };
        };
    };
    getOrganizationServices: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                organizationId: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["ApiResponseOrganizationServicesResponse"];
                };
            };
        };
    };
    subscribe_5: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                organizationId: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["SubscribeOrganizationServiceRequest"];
            };
        };
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["ApiResponseOrganizationServicesResponse"];
                };
            };
        };
    };
    listOrganizationResources: {
        parameters: {
            query?: {
                category?: string;
                status?: string;
            };
            header?: never;
            path: {
                organizationId: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["ApiResponseListMaterialResourceResponse"];
                };
            };
        };
    };
    registerOrganizationResource: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                organizationId: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["OrganizationScopedResourceRequest"];
            };
        };
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["ApiResponseMaterialResourceResponse"];
                };
            };
        };
    };
    reopenOrganization: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                organizationId: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["GovernanceActionRequest"];
            };
        };
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["ApiResponseOrganizationResponse"];
                };
            };
        };
    };
    rejectOrganization: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                organizationId: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["GovernanceActionRequest"];
            };
        };
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["ApiResponseOrganizationResponse"];
                };
            };
        };
    };
    list_41: {
        parameters: {
            query?: {
                agencyId?: string;
            };
            header?: never;
            path: {
                organizationId: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["ApiResponseListCampaignResponse"];
                };
            };
        };
    };
    plan: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                organizationId: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["PlanCampaignRequest"];
            };
        };
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["ApiResponseCampaignResponse"];
                };
            };
        };
    };
    submit_4: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                campaignId: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["SubmitCampaignRequest"];
            };
        };
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["ApiResponseCampaignResponse"];
                };
            };
        };
    };
    start_3: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                campaignId: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["ApiResponseCampaignResponse"];
                };
            };
        };
    };
    approve_6: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                campaignId: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["ApiResponseCampaignResponse"];
                };
            };
        };
    };
    listOrganizationDomains: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                organizationId: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["ApiResponseListOrganizationDomainResponse"];
                };
            };
        };
    };
    linkOrganizationDomain: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                organizationId: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["LinkOrganizationDomainRequest"];
            };
        };
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["ApiResponseOrganizationDomainResponse"];
                };
            };
        };
    };
    assignManager: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                organizationId: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["AssignManagerRequest"];
            };
        };
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["ApiResponseManagerResponse"];
                };
            };
        };
    };
    removeManager: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                organizationId: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["ApiResponseVoid"];
                };
            };
        };
    };
    listPending: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                organizationId: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["ApiResponseListChangeRequestResponse"];
                };
            };
        };
    };
    submit_5: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                organizationId: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["SubmitChangeRequest"];
            };
        };
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["ApiResponseChangeRequestResponse"];
                };
            };
        };
    };
    decide_2: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                organizationId: string;
                requestId: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["DecisionRequest"];
            };
        };
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["ApiResponseChangeRequestResponse"];
                };
            };
        };
    };
    listOrganizationContacts: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                organizationId: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["ApiResponseListContactResponse"];
                };
            };
        };
    };
    createOrganizationContact: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                organizationId: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["NestedContactRequest"];
            };
        };
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["ApiResponseContactResponse"];
                };
            };
        };
    };
    applyCommercialSubscription: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                organizationId: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["ApplyCommercialSubscriptionRequest"];
            };
        };
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["ApiResponseOrganizationCommercialSubscriptionResponse"];
                };
            };
        };
    };
    closeOrganization: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                organizationId: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["GovernanceActionRequest"];
            };
        };
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["ApiResponseOrganizationResponse"];
                };
            };
        };
    };
    listCertifications: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                organizationId: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["ApiResponseListCertificationResponse"];
                };
            };
        };
    };
    createCertification: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                organizationId: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["CreateCertificationRequest"];
            };
        };
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["ApiResponseCertificationResponse"];
                };
            };
        };
    };
    approveOrganization: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                organizationId: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["GovernanceActionRequest"];
            };
        };
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["ApiResponseOrganizationResponse"];
                };
            };
        };
    };
    listAgencies: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                organizationId: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["ApiResponseListAgencyResponse"];
                };
            };
        };
    };
    createAgency: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                organizationId: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["CreateAgencyRequest"];
            };
        };
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["ApiResponseAgencyResponse"];
                };
            };
        };
    };
    suspendAgency: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                organizationId: string;
                agencyId: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["GovernanceActionRequest"];
            };
        };
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["ApiResponseAgencyResponse"];
                };
            };
        };
    };
    listAgencyResources: {
        parameters: {
            query?: {
                category?: string;
                status?: string;
            };
            header?: never;
            path: {
                organizationId: string;
                agencyId: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["ApiResponseListMaterialResourceResponse"];
                };
            };
        };
    };
    registerAgencyResource: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                organizationId: string;
                agencyId: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["AgencyScopedResourceRequest"];
            };
        };
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["ApiResponseMaterialResourceResponse"];
                };
            };
        };
    };
    list_42: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                organizationId: string;
                agencyId: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["ApiResponseListPhysicalSpaceResponse"];
                };
            };
        };
    };
    create_44: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                organizationId: string;
                agencyId: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["CreatePhysicalSpaceRequest"];
            };
        };
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["ApiResponsePhysicalSpaceResponse"];
                };
            };
        };
    };
    listResponsibilities: {
        parameters: {
            query?: {
                physicalSpaceId?: string;
            };
            header?: never;
            path: {
                organizationId: string;
                agencyId: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["ApiResponseListOperationalResponsibilityResponse"];
                };
            };
        };
    };
    assignResponsibility: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                organizationId: string;
                agencyId: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["AssignOperationalResponsibilityRequest"];
            };
        };
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["ApiResponseOperationalResponsibilityResponse"];
                };
            };
        };
    };
    closeAgency: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                organizationId: string;
                agencyId: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["GovernanceActionRequest"];
            };
        };
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["ApiResponseAgencyResponse"];
                };
            };
        };
    };
    activateAgency: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                organizationId: string;
                agencyId: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["GovernanceActionRequest"];
            };
        };
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["ApiResponseAgencyResponse"];
                };
            };
        };
    };
    listOrganizationAddresses: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                organizationId: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["ApiResponseListAddressResponse"];
                };
            };
        };
    };
    createOrganizationAddress: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                organizationId: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["NestedAddressRequest"];
            };
        };
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["ApiResponseAddressResponse"];
                };
            };
        };
    };
    listOrganizationActors: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                organizationId: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["ApiResponseListOrganizationActorResponse"];
                };
            };
        };
    };
    linkOrganizationActor: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                organizationId: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["LinkOrganizationActorRequest"];
            };
        };
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["ApiResponseOrganizationActorResponse"];
                };
            };
        };
    };
    listActivities: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                organizationId: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["ApiResponseListProposedActivityResponse"];
                };
            };
        };
    };
    createActivity: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                organizationId: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["CreateProposedActivityRequest"];
            };
        };
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["ApiResponseProposedActivityResponse"];
                };
            };
        };
    };
    create_45: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["CreatePointOfInterestRequest"];
            };
        };
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["ApiResponsePointOfInterestResponse"];
                };
            };
        };
    };
    upsert_3: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["UpsertOpeningHoursRequest"];
            };
        };
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["ApiResponseOpeningHoursResponse"];
                };
            };
        };
    };
    createCommercialPlan: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["SaveCommercialPlanRequest"];
            };
        };
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["ApiResponseCommercialPlanCatalogResponse"];
                };
            };
        };
    };
    markRead: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                deliveryId: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["NotificationDelivery"];
                };
            };
            /** @description Bad Request */
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": {
                        [key: string]: unknown;
                    };
                };
            };
        };
    };
    resendInvitation: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                membershipId: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["ApiResponseEmployeeMembershipResponse"];
                };
            };
        };
    };
    inviteEmployee: {
        parameters: {
            query: {
                organizationId: string;
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["InviteEmployeeRequest"];
            };
        };
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["ApiResponseEmployeeMembershipResponse"];
                };
            };
        };
    };
    acceptInvitation: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["AcceptInvitationRequest"];
            };
        };
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["ApiResponseEmployeeMembershipResponse"];
                };
            };
        };
    };
    listByOrganization_6: {
        parameters: {
            query: {
                organizationId: string;
                prospect?: boolean;
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["ApiResponseListThirdPartyResponse"];
                };
            };
        };
    };
    create_54: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["CreateCommercialThirdPartyRequest"];
            };
        };
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["ApiResponseThirdPartyResponse"];
                };
            };
        };
    };
    recomputeScore_3: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                thirdPartyId: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["ApiResponseThirdPartyResponse"];
                };
            };
        };
    };
    resendCredentials_3: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                thirdPartyId: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["ApiResponseVoid"];
                };
            };
        };
    };
    listBankAccounts_4: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                thirdPartyId: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["ApiResponseListThirdPartyBankAccountResponse"];
                };
            };
        };
    };
    addBankAccount_3: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                thirdPartyId: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["ThirdPartyBankAccountRequest"];
            };
        };
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["ApiResponseThirdPartyBankAccountResponse"];
                };
            };
        };
    };
    linkEmployee: {
        parameters: {
            query: {
                organizationId: string;
            };
            header?: never;
            path: {
                id: string;
                memberId: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["ApiResponseThirdPartyResponse"];
                };
            };
        };
    };
    listDomains: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["ApiResponseListBusinessDomainResponse"];
                };
            };
        };
    };
    createDomain: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["CreateBusinessDomainRequest"];
            };
        };
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["ApiResponseBusinessDomainResponse"];
                };
            };
        };
    };
    adminResetPassword: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                userId: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["ApiResponseAdminResetPasswordResponse"];
                };
            };
        };
    };
    setMfaExemption: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                userId: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["MfaExemptionRequest"];
            };
        };
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["ApiResponseUserAccountResponse"];
                };
            };
        };
    };
    signUp: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["PublicSignUpRequest"];
            };
        };
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["ApiResponseObject"];
                };
            };
        };
    };
    selectContext: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["SelectLoginContextRequest"];
            };
        };
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["ApiResponseObject"];
                };
            };
        };
    };
    resetPassword: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["ResetPasswordRequest"];
            };
        };
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["ApiResponseUserAccountResponse"];
                };
            };
        };
    };
    register_19: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["RegisterUserRequest"];
            };
        };
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["ApiResponseUserAccountResponse"];
                };
            };
        };
    };
    refresh_4: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["RefreshTokenRequest"];
            };
        };
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["ApiResponseRefreshTokenResponse"];
                };
            };
        };
    };
    requestPhoneVerification: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["IssueOtpRequest"];
            };
        };
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["ApiResponseOtpChallengeResponse"];
                };
            };
        };
    };
    confirmPhoneVerification: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["ConfirmMfaRequest"];
            };
        };
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["ApiResponseUserAccountResponse"];
                };
            };
        };
    };
    issuePasswordReset: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["IssuePasswordResetRequest"];
            };
        };
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["ApiResponseIssuedAuthChallengeResponse"];
                };
            };
        };
    };
    issueOtp: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["IssueOtpRequest"];
            };
        };
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["ApiResponseOtpChallengeResponse"];
                };
            };
        };
    };
    verifyOtp: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["VerifyOtpRequest"];
            };
        };
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["ApiResponseOtpVerificationResponse"];
                };
            };
        };
    };
    enableMfa: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["EnableMfaRequest"];
            };
        };
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["ApiResponseOtpChallengeResponse"];
                };
            };
        };
    };
    disableMfa: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: {
            content: {
                "application/json": components["schemas"]["DisableMfaRequest"];
            };
        };
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["ApiResponseUserAccountResponse"];
                };
            };
        };
    };
    requestMfaDisable: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["ApiResponseOtpChallengeResponse"];
                };
            };
        };
    };
    confirmMfa: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["ConfirmMfaRequest"];
            };
        };
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["ApiResponseUserAccountResponse"];
                };
            };
        };
    };
    createOwnedSpace: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["ApiResponseObject"];
                };
            };
        };
    };
    requestOwnedSpaceDeletion: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                tenantId: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["ApiResponseOtpChallengeResponse"];
                };
            };
        };
    };
    logout: {
        parameters: {
            query?: never;
            header?: {
                Authorization?: string;
            };
            path?: never;
            cookie?: never;
        };
        requestBody?: {
            content: {
                "application/json": components["schemas"]["RefreshTokenRequest"];
            };
        };
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["ApiResponseVoid"];
                };
            };
        };
    };
    login: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["LoginRequest"];
            };
        };
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["ApiResponseObject"];
                };
            };
        };
    };
    confirmLoginMfa: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["ConfirmMfaLoginRequest"];
            };
        };
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["ApiResponseLoginResponse"];
                };
            };
        };
    };
    confirmUsernameMigration: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["UsernameMigrationConfirmRequest"];
            };
        };
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["ApiResponseUserAccountResponse"];
                };
            };
        };
    };
    requestUsernameMigration: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["UsernameMigrationChallengeRequest"];
            };
        };
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["ApiResponseOtpChallengeResponse"];
                };
            };
        };
    };
    identify: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["IdentifyAccountRequest"];
            };
        };
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["ApiResponseIdentifyAccountResponse"];
                };
            };
        };
    };
    forgotPassword: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["ForgotPasswordRequest"];
            };
        };
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["ApiResponseForgotPasswordResponse"];
                };
            };
        };
    };
    resendEmailVerification: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": {
                    [key: string]: unknown;
                };
            };
        };
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["ApiResponseIssuedAuthChallengeResponse"];
                };
            };
        };
    };
    requestEmailVerification: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["ApiResponseIssuedAuthChallengeResponse"];
                };
            };
        };
    };
    confirmEmailVerification: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["ConfirmEmailVerificationRequest"];
            };
        };
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["ApiResponseUserAccountResponse"];
                };
            };
        };
    };
    discoverSignUpContexts: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["DiscoverSignUpContextsRequest"];
            };
        };
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["ApiResponseDiscoverSignUpContextsResponse"];
                };
            };
        };
    };
    discoverContexts: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["LoginRequest"];
            };
        };
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["ApiResponseDiscoverLoginContextsResponse"];
                };
            };
        };
    };
    changePassword_1: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["ChangePasswordRequest"];
            };
        };
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["ApiResponseUserAccountResponse"];
                };
            };
        };
    };
    issueCaptcha: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["ApiResponseCaptchaChallengeResponse"];
                };
            };
        };
    };
    verifyCaptcha: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["VerifyCaptchaRequest"];
            };
        };
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["ApiResponseCaptchaVerificationResponse"];
                };
            };
        };
    };
    authorize_1: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["AuthorizeRequest"];
            };
        };
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["ApiResponseObject"];
                };
            };
        };
    };
    reactivateMyBusinessActorProfile: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["ApiResponseBusinessActorResponse"];
                };
            };
        };
    };
    getById_6: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                thirdPartyId: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["ApiResponseThirdPartyResponse"];
                };
            };
        };
    };
    delete_15: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                thirdPartyId: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["ApiResponseVoid"];
                };
            };
        };
    };
    update_23: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                thirdPartyId: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["UpdateThirdPartyRequest"];
            };
        };
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["ApiResponseThirdPartyResponse"];
                };
            };
        };
    };
    qualify: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                thirdPartyId: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["ThirdPartyQualificationRequest"];
            };
        };
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["ApiResponseThirdPartyResponse"];
                };
            };
        };
    };
    scheduleFollowUp_1: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                thirdPartyId: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["ThirdPartyFollowUpRequest"];
            };
        };
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["ApiResponseThirdPartyResponse"];
                };
            };
        };
    };
    completeFollowUp_1: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                thirdPartyId: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["ThirdPartyFollowUpRequest"];
            };
        };
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["ApiResponseThirdPartyResponse"];
                };
            };
        };
    };
    deactivate_8: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                thirdPartyId: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["ApiResponseThirdPartyResponse"];
                };
            };
        };
    };
    defineBankAccount: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                thirdPartyId: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": string;
            };
        };
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["ApiResponseThirdPartyResponse"];
                };
            };
        };
    };
    setPrimaryBankAccount: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                thirdPartyId: string;
                bankAccountId: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["ApiResponseVoid"];
                };
            };
        };
    };
    activate_9: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                thirdPartyId: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["ApiResponseThirdPartyResponse"];
                };
            };
        };
    };
    defineAccountingAccount: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                thirdPartyId: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": string;
            };
        };
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["ApiResponseThirdPartyResponse"];
                };
            };
        };
    };
    getOrder: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                orderId: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["ApiResponseSalesOrderResponse"];
                };
            };
        };
    };
    deleteOrder: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                orderId: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["ApiResponseVoid"];
                };
            };
        };
    };
    updateOrder: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                orderId: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["CreateSalesOrderRequest"];
            };
        };
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["ApiResponseSalesOrderResponse"];
                };
            };
        };
    };
    getOrganization: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                organizationId: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["ApiResponseOrganizationResponse"];
                };
            };
        };
    };
    updateOrganization: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                organizationId: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["UpdateOrganizationRequest"];
            };
        };
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["ApiResponseOrganizationResponse"];
                };
            };
        };
    };
    updateQuota: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                organizationId: string;
                serviceCode: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["UpdateOrganizationServiceQuotaRequest"];
            };
        };
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["ApiResponseOrganizationServicesResponse"];
                };
            };
        };
    };
    updateAgency: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                agencyId: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["UpdateAgencyRequest"];
            };
        };
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["ApiResponseAgencyResponse"];
                };
            };
        };
    };
    deleteCommercialPlan: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                planCode: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["ApiResponseVoid"];
                };
            };
        };
    };
    updateCommercialPlan: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                planCode: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["SaveCommercialPlanRequest"];
            };
        };
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["ApiResponseCommercialPlanCatalogResponse"];
                };
            };
        };
    };
    getById_9: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                thirdPartyId: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["ApiResponseThirdPartyResponse"];
                };
            };
        };
    };
    delete_19: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                thirdPartyId: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["ApiResponseVoid"];
                };
            };
        };
    };
    update_27: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                thirdPartyId: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["UpdateThirdPartyRequest"];
            };
        };
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["ApiResponseThirdPartyResponse"];
                };
            };
        };
    };
    qualify_3: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                thirdPartyId: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["ThirdPartyQualificationRequest"];
            };
        };
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["ApiResponseThirdPartyResponse"];
                };
            };
        };
    };
    scheduleFollowUp_4: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                thirdPartyId: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["ThirdPartyFollowUpRequest"];
            };
        };
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["ApiResponseThirdPartyResponse"];
                };
            };
        };
    };
    completeFollowUp_4: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                thirdPartyId: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["ThirdPartyFollowUpRequest"];
            };
        };
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["ApiResponseThirdPartyResponse"];
                };
            };
        };
    };
    deactivate_11: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                thirdPartyId: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["ApiResponseThirdPartyResponse"];
                };
            };
        };
    };
    defineBankAccount_3: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                thirdPartyId: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": string;
            };
        };
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["ApiResponseThirdPartyResponse"];
                };
            };
        };
    };
    setPrimaryBankAccount_3: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                thirdPartyId: string;
                bankAccountId: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["ApiResponseVoid"];
                };
            };
        };
    };
    activate_12: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                thirdPartyId: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["ApiResponseThirdPartyResponse"];
                };
            };
        };
    };
    defineAccountingAccount_3: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                thirdPartyId: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": string;
            };
        };
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["ApiResponseThirdPartyResponse"];
                };
            };
        };
    };
    template: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["ApiResponseCsvTemplateResponse"];
                };
            };
        };
    };
    listWithoutBankAccount: {
        parameters: {
            query: {
                organizationId: string;
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["ApiResponseListThirdPartyResponse"];
                };
            };
        };
    };
    listWithoutAccountingAccount: {
        parameters: {
            query: {
                organizationId: string;
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["ApiResponseListThirdPartyResponse"];
                };
            };
        };
    };
    statistics: {
        parameters: {
            query: {
                organizationId: string;
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["ApiResponseThirdPartyStatisticsResponse"];
                };
            };
        };
    };
    searchByOrganization: {
        parameters: {
            query: {
                organizationId: string;
                q: string;
                segment?: string;
                minimumQualificationScore?: number;
                active?: boolean;
                followUpStatus?: string;
                page?: number;
                size?: number;
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["ApiResponseListThirdPartySearchResponse"];
                };
            };
        };
    };
    findByBankAccount: {
        parameters: {
            query: {
                organizationId: string;
            };
            header?: never;
            path: {
                bankAccountNumber: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["ApiResponseThirdPartyResponse"];
                };
            };
        };
    };
    findByAccountingAccount: {
        parameters: {
            query: {
                organizationId: string;
            };
            header?: never;
            path: {
                accountingAccount: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["ApiResponseThirdPartyResponse"];
                };
            };
        };
    };
    listAgencyMovements: {
        parameters: {
            query: {
                organizationId: string;
                agencyId: string;
                page?: number;
                size?: number;
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["ApiResponseObject"];
                };
            };
        };
    };
    getBalance_1: {
        parameters: {
            query: {
                organizationId: string;
                agencyId: string;
                productId: string;
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["ApiResponseStockBalanceResponse"];
                };
            };
        };
    };
    listBalances: {
        parameters: {
            query: {
                organizationId: string;
                agencyId: string;
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["ApiResponseListStockBalanceResponse"];
                };
            };
        };
    };
    near: {
        parameters: {
            query: {
                longitude: number;
                latitude: number;
                radiusMeters?: number;
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["ApiResponseListWarehouseView"];
                };
            };
        };
    };
    get_27: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["ApiResponseUomView"];
                };
            };
        };
    };
    traceForward: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                lotId: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["ApiResponseListGenealogyView"];
                };
            };
        };
    };
    traceBackward: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                lotId: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["ApiResponseListGenealogyView"];
                };
            };
        };
    };
    listMedia_1: {
        parameters: {
            query: {
                productIds: string[];
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["ApiResponseListMediaView"];
                };
            };
        };
    };
    near_1: {
        parameters: {
            query: {
                longitude: number;
                latitude: number;
                radiusMeters?: number;
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["ApiResponseListResourceView"];
                };
            };
        };
    };
    marketsServing: {
        parameters: {
            query: {
                longitude: number;
                latitude: number;
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["ApiResponseListMarketView"];
                };
            };
        };
    };
    deliveryServing: {
        parameters: {
            query: {
                longitude: number;
                latitude: number;
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["ApiResponseListDeliveryView"];
                };
            };
        };
    };
    getWallet: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                walletId: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["ApiResponseWalletResponse"];
                };
            };
        };
    };
    listTransactions_1: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                walletId: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["ApiResponseListTransactionResponse"];
                };
            };
        };
    };
    listWalletRechargeOrders: {
        parameters: {
            query?: {
                limit?: number;
            };
            header?: never;
            path: {
                walletId: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["ApiResponseListWalletRechargeResponse"];
                };
            };
        };
    };
    list_54: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                walletId: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["ApiResponseWalletHoldsResponse"];
                };
            };
        };
    };
    canOperate: {
        parameters: {
            query: {
                amount: number;
            };
            header?: never;
            path: {
                walletId: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["ApiResponseBoolean"];
                };
            };
        };
    };
    visibleWallets: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["ApiResponseListVisibleWalletResponse"];
                };
            };
        };
    };
    getRechargeOrder: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                orderId: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["ApiResponseWalletRechargeResponse"];
                };
            };
        };
    };
    getWalletByOwner: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                ownerId: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["ApiResponseWalletResponse"];
                };
            };
        };
    };
    serviceWorkspace: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                organizationId: string;
                workspaceCode: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["ApiResponseServiceWorkspaceView"];
                };
            };
        };
    };
    searchOrganizationResources: {
        parameters: {
            query: {
                q: string;
                category?: string;
                status?: string;
            };
            header?: never;
            path: {
                organizationId: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["ApiResponseListMaterialResourceSearchResponse"];
                };
            };
        };
    };
    listOrganizationReservations: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                organizationId: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["ApiResponseListResourceReservationResponse"];
                };
            };
        };
    };
    listOrganizationAssignments: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                organizationId: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["ApiResponseListResourceAssignmentResponse"];
                };
            };
        };
    };
    organizationInventory: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                organizationId: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["ApiResponseGeneralizedInventoryView"];
                };
            };
        };
    };
    getBranding: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                organizationId: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["OrganizationBrandingResponse"];
                };
            };
        };
    };
    organizationPortfolio: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                organizationId: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["ApiResponseAssetPortfolioView"];
                };
            };
        };
    };
    searchAgencyResources: {
        parameters: {
            query: {
                q: string;
                category?: string;
                status?: string;
            };
            header?: never;
            path: {
                organizationId: string;
                agencyId: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["ApiResponseListMaterialResourceSearchResponse"];
                };
            };
        };
    };
    tree: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                organizationId: string;
                agencyId: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["ApiResponseListPhysicalSpaceResponse"];
                };
            };
        };
    };
    agencyOperationalSite: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                organizationId: string;
                agencyId: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["ApiResponseOperationalSiteView"];
                };
            };
        };
    };
    readiness: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                organizationId: string;
                agencyId: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["ApiResponseOperationalSiteReadinessView"];
                };
            };
        };
    };
    agencyInventory: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                organizationId: string;
                agencyId: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["ApiResponseGeneralizedInventoryView"];
                };
            };
        };
    };
    agencyPortfolio: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                organizationId: string;
                agencyId: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["ApiResponseAssetPortfolioView"];
                };
            };
        };
    };
    organizationAssets: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                organizationId: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["ApiResponseListAssetProfileResponse"];
                };
            };
        };
    };
    overview_1: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                organizationId: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["ApiResponseAdvancedAssetOverview"];
                };
            };
        };
    };
    listPacks: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["ApiResponseListOrganizationServicePackResponse"];
                };
            };
        };
    };
    listCatalog: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["ApiResponseListOrganizationServiceCatalogResponse"];
                };
            };
        };
    };
    searchOrganizations: {
        parameters: {
            query: {
                q: string;
                organizationType?: string;
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["ApiResponseListOrganizationSearchResponse"];
                };
            };
        };
    };
    listByAgency: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                organizationId: string;
                agencyId: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["ApiResponseListPointOfInterestResponse"];
                };
            };
        };
    };
    listByAgency_1: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                organizationId: string;
                agencyId: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["ApiResponseListOpeningHoursResponse"];
                };
            };
        };
    };
    listMyOrganizations: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["ApiResponseListOrganizationResponse"];
                };
            };
        };
    };
    listCommercialSubscriptionCatalog: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["ApiResponseCommercialSubscriptionCatalogResponse"];
                };
            };
        };
    };
    inbox: {
        parameters: {
            query?: {
                application?: string;
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["NotificationDelivery"][];
                };
            };
            /** @description Bad Request */
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": {
                        [key: string]: unknown;
                    };
                };
            };
        };
    };
    listEmployees_1: {
        parameters: {
            query: {
                organizationId: string;
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["ApiResponseListEmployeeMembershipResponse"];
                };
            };
        };
    };
    listRoles_3: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["ApiResponseListOrganizationRoleResponse"];
                };
            };
        };
    };
    listWithoutBankAccount_3: {
        parameters: {
            query: {
                organizationId: string;
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["ApiResponseListThirdPartyResponse"];
                };
            };
        };
    };
    listWithoutAccountingAccount_3: {
        parameters: {
            query: {
                organizationId: string;
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["ApiResponseListThirdPartyResponse"];
                };
            };
        };
    };
    statistics_3: {
        parameters: {
            query: {
                organizationId: string;
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["ApiResponseThirdPartyStatisticsResponse"];
                };
            };
        };
    };
    searchByOrganization_3: {
        parameters: {
            query: {
                organizationId: string;
                q: string;
                segment?: string;
                minimumQualificationScore?: number;
                active?: boolean;
                followUpStatus?: string;
                page?: number;
                size?: number;
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["ApiResponseListThirdPartySearchResponse"];
                };
            };
        };
    };
    getByMember: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                memberId: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["ApiResponseThirdPartyResponse"];
                };
            };
        };
    };
    findByBankAccount_3: {
        parameters: {
            query: {
                organizationId: string;
            };
            header?: never;
            path: {
                bankAccountNumber: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["ApiResponseThirdPartyResponse"];
                };
            };
        };
    };
    findByAccountingAccount_3: {
        parameters: {
            query: {
                organizationId: string;
            };
            header?: never;
            path: {
                accountingAccount: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["ApiResponseThirdPartyResponse"];
                };
            };
        };
    };
    myWorkspaces: {
        parameters: {
            query: {
                serviceCode: string;
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["ApiResponseListUserWorkspaceResponse"];
                };
            };
        };
    };
    myMemberships: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["ApiResponseListUserMembershipResponse"];
                };
            };
        };
    };
    deleteBankAccount: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                thirdPartyId: string;
                bankAccountId: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["ApiResponseVoid"];
                };
            };
        };
    };
    removeMedia: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                productId: string;
                mediaId: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["ApiResponseVoid"];
                };
            };
        };
    };
    remove: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                walletId: string;
                numberId: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["ApiResponseVoid"];
                };
            };
        };
    };
    unsubscribe_4: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                organizationId: string;
                serviceCode: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["ApiResponseOrganizationServicesResponse"];
                };
            };
        };
    };
    deleteOrganizationContact: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                organizationId: string;
                contactId: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["ApiResponseVoid"];
                };
            };
        };
    };
    deleteOrganizationAddress: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                organizationId: string;
                addressId: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["ApiResponseVoid"];
                };
            };
        };
    };
    deleteBankAccount_3: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                thirdPartyId: string;
                bankAccountId: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["ApiResponseVoid"];
                };
            };
        };
    };
    unlinkEmployee: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["ApiResponseVoid"];
                };
            };
        };
    };
    deleteOwnedSpace: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                tenantId: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["DeleteOwnedSpaceRequest"];
            };
        };
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["ApiResponseVoid"];
                };
            };
        };
    };
}
