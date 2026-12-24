export const HOLDOUT = [
    ['holdout/expired-session', [
        'isExpired',
        'isExpiredSession',
        'hasExpired',
    ]],
    [
        'holdout/total-price',
        [
            'getTotal',
            'getTotalPrice',
            'calculateTotal',
            'calculatePrice',
        ],
    ],
    [
        'holdout/admin-role',
        ['isAdmin', 'hasAdminRole'],
    ],
    [
        'holdout/full-name',
        [
            'getFullName',
            'formatFullName',
            'formatName',
            'buildName',
        ],
    ],
    ['holdout/by-date', [
        'compareDates',
        'compareByDate',
        'compareCreatedAt',
        'compareByCreatedAt',
    ]],
    [
        'holdout/group-by-type',
        [
            'addByType',
            'groupByType',
            'groupType',
            'collectByType',
        ],
    ],
    [
        'holdout/hidden-file',
        [
            'isHidden',
            'isHiddenFile',
            'isDotFile',
            'startsWithDot',
        ],
    ],
    ['holdout/trim-slash', [
        'removeTrailingSlash',
        'removeSlash',
        'trimSlash',
    ]],
];
