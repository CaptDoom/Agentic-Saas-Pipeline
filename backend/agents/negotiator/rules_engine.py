from dataclasses import dataclass
from typing import Optional, List
import logging

logger = logging.getLogger("negotiator")

@dataclass
class ConcessionOption:
    name: str
    description: str
    gross_margin_impact: float
    ae_commission_after: float
    recommended: bool

class NegotiatorRulesEngine:
    def __init__(self, pricing_table: dict, commission_config: dict):
        self.pricing = pricing_table
        self.commission = commission_config
        self.MIN_GROSS_MARGIN = 0.40  # Hard floor margin
        self.MAX_SETUP_FEE_WAIVER_TERM = 12
    
    def calculate_concession_options(self, deal: dict) -> List[ConcessionOption]:
        base_mrr = deal.get("proposed_mrr", 500)
        contract_months = deal.get("proposed_term_months", 12)
        base_margin = deal.get("base_gross_margin", 0.70)
        ae_rate = self.commission.get("ae_rate", 0.10)
        
        options = []
        
        # Option 1: Waive setup fee
        setup_fee = self.pricing.get("setup_fee", 1500)
        if contract_months >= self.MAX_SETUP_FEE_WAIVER_TERM:
            margin_impact = setup_fee / max((base_mrr * contract_months), 1)
            new_margin = base_margin - margin_impact
            if new_margin >= self.MIN_GROSS_MARGIN:
                ae_commission = (base_mrr * contract_months * new_margin) * ae_rate
                options.append(ConcessionOption(
                    name="Waive setup fee",
                    description=f"Remove the ${setup_fee:,.0f} setup fee",
                    gross_margin_impact=margin_impact,
                    ae_commission_after=ae_commission,
                    recommended=False
                ))
        
        # Option 2: First 3 months at 25% discount
        discounted_mrr = base_mrr * 0.75
        blended_mrr = (discounted_mrr * 3 + base_mrr * max((contract_months - 3), 0)) / max(contract_months, 1)
        blended_margin = base_margin * (blended_mrr / max(base_mrr, 1))
        
        if blended_margin >= self.MIN_GROSS_MARGIN:
            ae_commission = (blended_mrr * contract_months * blended_margin) * ae_rate
            options.append(ConcessionOption(
                name="Discounted first quarter",
                description="25% off months 1-3",
                gross_margin_impact=base_margin - blended_margin,
                ae_commission_after=ae_commission,
                recommended=False
            ))
            
        # Optional LLM Injection to select optimal based on real-time transcripts
        if options:
            logger.info("Negotiation Options prepared safely within limits.")
            options[0].recommended = True 

        return options
