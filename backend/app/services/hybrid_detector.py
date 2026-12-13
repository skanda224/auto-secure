
from app.services.threat_detector import detect_threat
from app.services.ml_detector import predict_all


def detect_hybrid(event, flow=None):

    # Step 1: Run rule-based detection
    rule_alert = detect_threat(event)

    # Step 2: Run ML detection if network-flow features are available
    ml_results = None

    if flow is not None:
        ml_results = predict_all(flow)

    # Step 3: Combine detection results
    if rule_alert:

        rule_alert["detection_method"] = "Rule-based"

        if ml_results:
            rule_alert["ml_predictions"] = ml_results

        return rule_alert

    if ml_results:

        attack_votes = sum(
            result["prediction"] == 1
            for result in ml_results.values()
        )

        if attack_votes >= 2:
            return {
                "source_ip": event.get("source_ip"),
                "threat": "Machine Learning Detected Attack",
                "severity": "high",
                "reason": "Multiple ML models detected suspicious network activity",
                "detection_method": "Machine Learning",
                "model_agreement": f"{attack_votes}/3",
                "ml_predictions": ml_results
            }

        return {
            "source_ip": event.get("source_ip"),
            "threat": "Benign Network Activity",
            "severity": "low",
            "reason": "ML models did not identify a majority attack prediction",
            "detection_method": "Machine Learning",
            "model_agreement": f"{attack_votes}/3",
            "ml_predictions": ml_results
        }

    return None
