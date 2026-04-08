exports.analyzeTransaction = (transaction, accountHistory) => {
    let score = 0;
    const reasons = [];
    const { amount, transaction_time, recent_txns_count, avg_amount } = transaction;

    if (amount > 50000) {
        score += 40;
        reasons.push("High value transfer");
    }

    if (transaction_time) {
        const hour = new Date(transaction_time).getHours();
        if (hour >= 23 || hour < 5) {
            score += 30;
            reasons.push("Unusual hour");
        }
    } else {
        const hour = new Date().getHours();
        if (hour >= 23 || hour < 5) {
            score += 30;
            reasons.push("Unusual hour");
        }
    }

    if (recent_txns_count > 3) {
        score += 50;
        reasons.push("Rapid transactions");
    }

    if (avg_amount > 0 && amount > 10 * avg_amount) {
        score += 35;
        reasons.push("Abnormal amount spike");
    }

    let severity = 'low';
    let isSuspicious = false;

    if (score >= 40) {
        isSuspicious = true;
    }

    if (score >= 70) {
        severity = 'high';
    } else if (score >= 40) {
        severity = 'medium';
    }

    return {
        isSuspicious,
        reasons,
        severity,
        score
    };
};
