// ===== ENHANCED TIP CALCULATOR WITH GROUP MANAGEMENT =====
// Author: Advanced Tip Calculator Team
// Description: Full-featured tip calculator with individual group member management

class EnhancedTipCalculator {
    constructor() {
        this.settings = {
            currency: 'USD',
            theme: 'light',
            defaultTipPercentage: 20,
            roundUp: false,
            tipOnTax: false,
            splitEvenly: true,
            calculationMode: 'single' // 'single' or 'group'
        };
        
        this.currentCalculation = {
            billAmount: 0,
            tipPercentage: 20,
            taxPercentage: 0,
            discountAmount: 0,
            serviceRating: 4
        };
        
        this.groupMembers = [
            { id: 1, name: 'You' }
        ];
        
        this.memberIdCounter = 1;
        
        this.currencies = {
            USD: { symbol: '$', name: 'US Dollar', decimals: 2 },
            EUR: { symbol: '€', name: 'Euro', decimals: 2 },
            GBP: { symbol: '£', name: 'British Pound', decimals: 2 },
            CAD: { symbol: 'C$', name: 'Canadian Dollar', decimals: 2 },
            AUD: { symbol: 'A$', name: 'Australian Dollar', decimals: 2 },
            JPY: { symbol: '¥', name: 'Japanese Yen', decimals: 0 },
            INR: { symbol: '₹', name: 'Indian Rupee', decimals: 2 }
        };
        
        this.serviceRatings = {
            1: { name: 'Poor', tipPercentage: 10 },
            2: { name: 'Fair', tipPercentage: 15 },
            3: { name: 'Good', tipPercentage: 18 },
            4: { name: 'Great', tipPercentage: 20 },
            5: { name: 'Excellent', tipPercentage: 25 }
        };
        
        this.history = [];
        this.isAdvancedOptionsVisible = false;
        
        this.init();
    }
    
    // ===== INITIALIZATION =====
    init() {
        this.loadSettings();
        this.loadHistory();
        this.loadGroupMembers();
        this.bindEvents();
        this.updateUI();
        this.applyTheme();
        this.updateModeToggleUI(); // Initialize mode toggle UI
        this.showWelcomeAnimation();
        this.updateGroupMembersList();
        this.updateMemberBreakdown();
    }
    
    bindEvents() {
        // Input events
        document.getElementById('billAmount').addEventListener('input', (e) => this.handleBillAmountChange(e));
        document.getElementById('tipSlider').addEventListener('input', (e) => this.handleTipSliderChange(e));
        document.getElementById('customTip').addEventListener('input', (e) => this.handleCustomTipChange(e));
        document.getElementById('taxPercentage').addEventListener('input', (e) => this.handleTaxPercentageChange(e));
        document.getElementById('discountAmount').addEventListener('input', (e) => this.handleDiscountAmountChange(e));
        
        // Button events
        document.getElementById('advancedToggle').addEventListener('click', () => this.toggleAdvancedOptions());
        document.getElementById('themeToggle').addEventListener('click', () => this.toggleTheme());
        document.getElementById('currencySelector').addEventListener('change', (e) => this.changeCurrency(e.target.value));
        
        // Group management events
        document.getElementById('addPersonBtn').addEventListener('click', () => this.showAddPersonModal());
        document.getElementById('clearGroupBtn').addEventListener('click', () => this.clearAllMembers());
        document.getElementById('confirmAddPerson').addEventListener('click', () => this.addPersonFromModal());
        
        // Quick add events
        document.querySelectorAll('.quick-add-btn').forEach(btn => {
            btn.addEventListener('click', (e) => this.quickAddMembers(parseInt(e.target.dataset.count)));
        });
        
        // Service rating buttons
        document.querySelectorAll('.rating-btn').forEach(btn => {
            btn.addEventListener('click', (e) => this.handleServiceRating(e));
        });
        
        // Preset tip buttons
        document.querySelectorAll('.preset-btn').forEach(btn => {
            btn.addEventListener('click', (e) => this.handlePresetTip(e));
        });
        
        // Checkbox events
        document.getElementById('tipOnTax').addEventListener('change', (e) => this.handleTipOnTaxChange(e));
        document.getElementById('roundUp').addEventListener('change', (e) => this.handleRoundUpChange(e));
        document.getElementById('splitEvenly').addEventListener('change', (e) => this.handleSplitEvenlyChange(e));
        
        // Action buttons
        document.getElementById('saveCalculation').addEventListener('click', () => this.saveCalculation());
        document.getElementById('shareResults').addEventListener('click', () => this.showShareModal());
        document.getElementById('resetCalculator').addEventListener('click', () => this.resetCalculator());
        
        // History controls
        document.getElementById('exportHistory').addEventListener('click', () => this.exportHistory());
        document.getElementById('clearHistory').addEventListener('click', () => this.clearHistory());
        
        // Modal events
        document.querySelectorAll('.modal-close').forEach(btn => {
            btn.addEventListener('click', (e) => this.closeModal(e.target.dataset.modal));
        });
        
        // Footer link events
        document.getElementById('aboutBtn').addEventListener('click', () => this.showModal('aboutModal'));
        document.getElementById('helpBtn').addEventListener('click', () => this.showModal('helpModal'));
        document.getElementById('feedbackBtn').addEventListener('click', () => this.showModal('feedbackModal'));
        
        // Share modal events
        document.getElementById('copyToClipboard').addEventListener('click', () => this.copyToClipboard());
        document.getElementById('shareWhatsApp').addEventListener('click', () => this.shareViaWhatsApp());
        document.getElementById('shareEmail').addEventListener('click', () => this.shareViaEmail());
        
        // Global modal close on backdrop click
        document.querySelectorAll('.modal').forEach(modal => {
            modal.addEventListener('click', (e) => {
                if (e.target === modal) {
                    this.closeModal(modal.id);
                }
            });
        });
        
        // Keyboard shortcuts
        document.addEventListener('keydown', (e) => this.handleKeyboardShortcuts(e));
        
        // Window events
        window.addEventListener('resize', () => this.handleResize());
        document.addEventListener('visibilitychange', () => this.handleVisibilityChange());
        
        // Calculation mode toggle events
        document.querySelectorAll('.mode-toggle-btn').forEach(btn => {
            btn.addEventListener('click', (e) => this.switchCalculationMode(e.target.dataset.mode));
        });
        
        // Enter key for add person modal
        document.getElementById('newPersonName').addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                this.addPersonFromModal();
            }
        });
    }
    
    // ===== GROUP MEMBER MANAGEMENT =====
    addMember(name = '') {
        this.memberIdCounter++;
        const newMember = {
            id: this.memberIdCounter,
            name: name || `Person ${this.groupMembers.length + 1}`
        };
        
        this.groupMembers.push(newMember);
        this.saveGroupMembers();
        this.updateGroupMembersList();
        this.updateMemberBreakdown();
        this.calculate();
        
        this.showToast(`Added ${newMember.name} to the group`, 'success');
        return newMember;
    }
    
    removeMember(memberId) {
        if (this.groupMembers.length <= 1) {
            this.showToast('At least one person must remain in the group', 'warning');
            return;
        }
        
        const memberIndex = this.groupMembers.findIndex(m => m.id == memberId);
        if (memberIndex > -1) {
            const removedMember = this.groupMembers[memberIndex];
            this.groupMembers.splice(memberIndex, 1);
            this.saveGroupMembers();
            this.updateGroupMembersList();
            this.updateMemberBreakdown();
            this.calculate();
            
            this.showToast(`Removed ${removedMember.name} from the group`, 'success');
        }
    }
    
    updateMemberName(memberId, newName) {
        const member = this.groupMembers.find(m => m.id == memberId);
        if (member) {
            member.name = newName || `Person ${memberId}`;
            this.saveGroupMembers();
            this.updateMemberBreakdown();
        }
    }
    
    clearAllMembers() {
        if (confirm('Are you sure you want to clear all group members? This will reset to just yourself.')) {
            this.groupMembers = [{ id: 1, name: 'You' }];
            this.memberIdCounter = 1;
            this.saveGroupMembers();
            this.updateGroupMembersList();
            this.updateMemberBreakdown();
            this.calculate();
            
            this.showToast('Group cleared - reset to just you', 'success');
        }
    }
    
    quickAddMembers(totalCount) {
        // Clear current members except first one and add new ones
        this.groupMembers = [this.groupMembers[0]]; // Keep first member
        
        for (let i = 2; i <= totalCount; i++) {
            this.memberIdCounter++;
            this.groupMembers.push({
                id: this.memberIdCounter,
                name: `Person ${i}`
            });
        }
        
        this.saveGroupMembers();
        this.updateGroupMembersList();
        this.updateMemberBreakdown();
        this.calculate();
        
        this.showToast(`Group set to ${totalCount} people`, 'success');
    }
    
    showAddPersonModal() {
        document.getElementById('newPersonName').value = '';
        this.showModal('addPersonModal');
        setTimeout(() => {
            document.getElementById('newPersonName').focus();
        }, 100);
    }
    
    addPersonFromModal() {
        const nameInput = document.getElementById('newPersonName');
        const name = nameInput.value.trim();
        
        if (name) {
            this.addMember(name);
            this.closeModal('addPersonModal');
        } else {
            this.addMember();
            this.closeModal('addPersonModal');
        }
    }
    
    updateGroupMembersList() {
        const container = document.getElementById('groupMembers');
        
        container.innerHTML = this.groupMembers.map(member => `
            <div class="member-item animate-slide-in" data-member-id="${member.id}">
                <div class="member-input">
                    <i class="fas fa-user member-icon"></i>
                    <input type="text" 
                           class="member-name-input" 
                           placeholder="Enter name..." 
                           value="${member.name}"
                           data-member-id="${member.id}"
                           maxlength="50">
                    ${this.groupMembers.length > 1 ? `
                        <button class="btn-remove-member" data-member-id="${member.id}" title="Remove ${member.name}">
                            <i class="fas fa-times"></i>
                        </button>
                    ` : ''}
                </div>
            </div>
        `).join('');
        
        // Bind events for member name inputs
        container.querySelectorAll('.member-name-input').forEach(input => {
            input.addEventListener('input', (e) => {
                this.updateMemberName(parseInt(e.target.dataset.memberId), e.target.value);
            });
            input.addEventListener('blur', (e) => {
                this.updateMemberName(parseInt(e.target.dataset.memberId), e.target.value);
            });
        });
        
        // Bind events for remove buttons
        container.querySelectorAll('.btn-remove-member').forEach(btn => {
            btn.addEventListener('click', (e) => {
                this.removeMember(parseInt(e.target.closest('.btn-remove-member').dataset.memberId));
            });
        });
    }
    
    updateMemberBreakdown() {
        // Only show individual breakdown in group mode
        const membersBreakdownSection = document.getElementById('membersBreakdownSection');
        if (this.settings.calculationMode === 'single') {
            if (membersBreakdownSection) {
                membersBreakdownSection.style.display = 'none';
            }
            return;
        }
        
        if (membersBreakdownSection) {
            membersBreakdownSection.style.display = 'block';
        }
        
        // Check if we have a valid bill amount first
        if (this.currentCalculation.billAmount <= 0) {
            document.getElementById('membersBreakdown').innerHTML = `
                <div class="empty-state">
                    <i class="fas fa-users"></i>
                    <p>Enter bill amount to see individual breakdown</p>
                </div>
            `;
            return;
        }
        
        // Calculate the amounts without calling this.calculate() to avoid recursion
        const {
            billAmount,
            tipPercentage,
            taxPercentage,
            discountAmount
        } = this.currentCalculation;
        
        // Perform calculations inline
        let adjustedBill = billAmount - discountAmount;
        let taxAmount = 0;
        let tipAmount = 0;
        
        // Calculate tax if provided
        if (taxPercentage > 0) {
            taxAmount = (adjustedBill * taxPercentage) / 100;
            if (!this.settings.tipOnTax) {
                tipAmount = (adjustedBill * tipPercentage) / 100;
            } else {
                tipAmount = ((adjustedBill + taxAmount) * tipPercentage) / 100;
            }
        } else {
            tipAmount = (adjustedBill * tipPercentage) / 100;
        }
        
        let totalAmount = adjustedBill + taxAmount + tipAmount;
        
        // Round up if enabled
        if (this.settings.roundUp) {
            const roundedTotal = Math.ceil(totalAmount);
            const additionalTip = roundedTotal - totalAmount;
            tipAmount += additionalTip;
            totalAmount = roundedTotal;
        }
        
        const container = document.getElementById('membersBreakdown');
        const memberCount = document.getElementById('memberCount');
        const averagePerPerson = document.getElementById('averagePerPerson');
        
        // Update member count
        memberCount.textContent = `(${this.groupMembers.length} ${this.groupMembers.length === 1 ? 'person' : 'people'})`;
        
        // Calculate per person amounts
        const billPerPerson = adjustedBill / this.groupMembers.length;
        const tipPerPerson = tipAmount / this.groupMembers.length;
        const taxPerPerson = taxAmount / this.groupMembers.length;
        const totalPerPerson = totalAmount / this.groupMembers.length;
        
        // Update average
        averagePerPerson.textContent = this.formatCurrency(totalPerPerson);
        
        // Generate individual breakdown
        container.innerHTML = this.groupMembers.map(member => `
            <div class="member-breakdown-item animate-slide-in">
                <div class="member-breakdown-header">
                    <div class="member-name">
                        <i class="fas fa-user"></i>
                        ${member.name}
                    </div>
                    <div class="member-total">${this.formatCurrency(totalPerPerson)}</div>
                </div>
                <div class="member-breakdown-details">
                    <div class="member-detail-item">
                        <div class="member-detail-label">Bill Share</div>
                        <div class="member-detail-value">${this.formatCurrency(billPerPerson)}</div>
                    </div>
                    <div class="member-detail-item">
                        <div class="member-detail-label">Tip Share</div>
                        <div class="member-detail-value">${this.formatCurrency(tipPerPerson)}</div>
                    </div>
                    ${taxAmount > 0 ? `
                        <div class="member-detail-item">
                            <div class="member-detail-label">Tax Share</div>
                            <div class="member-detail-value">${this.formatCurrency(taxPerPerson)}</div>
                        </div>
                    ` : ''}
                </div>
            </div>
        `).join('');
    }
    
    // ===== CALCULATION METHODS =====
    calculate() {
        const {
            billAmount,
            tipPercentage,
            taxPercentage,
            discountAmount
        } = this.currentCalculation;
        
        if (billAmount <= 0) {
            this.clearResults();
            return null;
        }
        
        let calculations = {
            originalBill: billAmount,
            taxAmount: 0,
            discountAmount: discountAmount,
            adjustedBill: billAmount,
            tipAmount: 0,
            totalAmount: 0,
            numberOfPeople: this.groupMembers.length
        };
        
        // Apply discount first
        calculations.adjustedBill = billAmount - discountAmount;
        
        // Calculate tax if provided
        if (taxPercentage > 0) {
            calculations.taxAmount = (calculations.adjustedBill * taxPercentage) / 100;
            if (!this.settings.tipOnTax) {
                // Tip on pre-tax amount
                calculations.tipAmount = (calculations.adjustedBill * tipPercentage) / 100;
            } else {
                // Tip on post-tax amount
                calculations.tipAmount = ((calculations.adjustedBill + calculations.taxAmount) * tipPercentage) / 100;
            }
        } else {
            // No tax, tip on adjusted bill amount
            calculations.tipAmount = (calculations.adjustedBill * tipPercentage) / 100;
        }
        
        // Calculate total
        calculations.totalAmount = calculations.adjustedBill + calculations.taxAmount + calculations.tipAmount;
        
        // Round up if enabled
        if (this.settings.roundUp) {
            const roundedTotal = Math.ceil(calculations.totalAmount);
            const additionalTip = roundedTotal - calculations.totalAmount;
            calculations.tipAmount += additionalTip;
            calculations.totalAmount = roundedTotal;
        }
        
        this.displayResults(calculations);
        this.updateMemberBreakdown();
        return calculations;
    }
    
    displayResults(calculations) {
        const currency = this.currencies[this.settings.currency];
        
        // Main results
        document.getElementById('totalAmount').textContent = this.formatCurrency(calculations.totalAmount);
        document.getElementById('displayBillAmount').textContent = this.formatCurrency(calculations.adjustedBill);
        document.getElementById('tipAmount').textContent = this.formatCurrency(calculations.tipAmount);
        
        // Tax display
        const taxResult = document.getElementById('taxResult');
        if (calculations.taxAmount > 0) {
            document.getElementById('taxAmount').textContent = this.formatCurrency(calculations.taxAmount);
            taxResult.style.display = 'flex';
        } else {
            taxResult.style.display = 'none';
        }
        
        // Discount display
        const discountResult = document.getElementById('discountResult');
        if (calculations.discountAmount > 0) {
            document.getElementById('discountDisplay').textContent = '-' + this.formatCurrency(calculations.discountAmount);
            discountResult.style.display = 'flex';
        } else {
            discountResult.style.display = 'none';
        }
        
        // Add animation to results
        this.animateResults();
    }
    
    clearResults() {
        document.getElementById('totalAmount').textContent = this.formatCurrency(0);
        document.getElementById('displayBillAmount').textContent = this.formatCurrency(0);
        document.getElementById('tipAmount').textContent = this.formatCurrency(0);
        document.getElementById('averagePerPerson').textContent = this.formatCurrency(0);
        
        document.getElementById('taxResult').style.display = 'none';
        document.getElementById('discountResult').style.display = 'none';
    }
    
    // ===== EVENT HANDLERS =====
    handleBillAmountChange(e) {
        const value = parseFloat(e.target.value) || 0;
        this.currentCalculation.billAmount = value;
        this.validateBillAmount(value);
        this.calculate();
    }
    
    handleTipSliderChange(e) {
        const value = parseFloat(e.target.value);
        this.currentCalculation.tipPercentage = value;
        document.getElementById('customTip').value = value;
        this.updateTipDisplay(value);
        this.updatePresetButtons(value);
        this.calculate();
    }
    
    handleCustomTipChange(e) {
        const value = parseFloat(e.target.value) || 0;
        this.currentCalculation.tipPercentage = value;
        document.getElementById('tipSlider').value = value;
        this.updateTipDisplay(value);
        this.updatePresetButtons(value);
        this.calculate();
    }
    
    handleTaxPercentageChange(e) {
        const value = parseFloat(e.target.value) || 0;
        this.currentCalculation.taxPercentage = Math.max(0, Math.min(50, value));
        this.calculate();
    }
    
    handleDiscountAmountChange(e) {
        const value = parseFloat(e.target.value) || 0;
        this.currentCalculation.discountAmount = Math.max(0, value);
        this.calculate();
    }
    
    handleServiceRating(e) {
        const button = e.currentTarget;
        const rating = parseInt(button.dataset.rating);
        
        // Update active state
        document.querySelectorAll('.rating-btn').forEach(btn => btn.classList.remove('active'));
        button.classList.add('active');
        
        // Update tip percentage based on rating
        const tipPercentage = this.serviceRatings[rating].tipPercentage;
        this.currentCalculation.tipPercentage = tipPercentage;
        this.currentCalculation.serviceRating = rating;
        
        // Update UI
        document.getElementById('tipSlider').value = tipPercentage;
        document.getElementById('customTip').value = tipPercentage;
        this.updateTipDisplay(tipPercentage);
        this.updatePresetButtons(tipPercentage);
        
        this.calculate();
        this.showToast(`Service rated as ${this.serviceRatings[rating].name} (${tipPercentage}% tip)`, 'success');
    }
    
    handlePresetTip(e) {
        const button = e.currentTarget;
        const tipPercentage = parseInt(button.dataset.tip);
        
        // Update active state
        document.querySelectorAll('.preset-btn').forEach(btn => btn.classList.remove('active'));
        button.classList.add('active');
        
        // Update values
        this.currentCalculation.tipPercentage = tipPercentage;
        document.getElementById('tipSlider').value = tipPercentage;
        document.getElementById('customTip').value = tipPercentage;
        this.updateTipDisplay(tipPercentage);
        
        this.calculate();
    }
    
    handleTipOnTaxChange(e) {
        this.settings.tipOnTax = e.target.checked;
        this.saveSettings();
        this.calculate();
    }
    
    handleRoundUpChange(e) {
        this.settings.roundUp = e.target.checked;
        this.saveSettings();
        this.calculate();
    }
    
    handleSplitEvenlyChange(e) {
        this.settings.splitEvenly = e.target.checked;
        this.saveSettings();
        this.calculate();
    }
    
    toggleAdvancedOptions() {
        const toggle = document.getElementById('advancedToggle');
        const options = document.getElementById('advancedOptions');
        const arrow = toggle.querySelector('.toggle-arrow');
        
        this.isAdvancedOptionsVisible = !this.isAdvancedOptionsVisible;
        
        if (this.isAdvancedOptionsVisible) {
            options.classList.add('expanded');
            toggle.classList.add('expanded');
            arrow.style.transform = 'rotate(180deg)';
        } else {
            options.classList.remove('expanded');
            toggle.classList.remove('expanded');
            arrow.style.transform = 'rotate(0deg)';
        }
    }
    
    // ===== SHARING WITH GROUP DETAILS =====
    showShareModal() {
        if (this.currentCalculation.billAmount <= 0) {
            this.showToast('Please calculate something first', 'error');
            return;
        }
        
        const calculations = this.calculate();
        const shareText = this.generateShareText(calculations);
        document.getElementById('sharePreview').textContent = shareText;
        this.showModal('shareModal');
    }
    
    generateShareText(calculations) {
        const currency = this.currencies[this.settings.currency];
        const { billAmount, tipPercentage } = this.currentCalculation;
        
        let text = `🧮 Group Bill Split Results\n\n`;
        text += `💵 Total Bill: ${currency.symbol}${billAmount.toFixed(currency.decimals)}\n`;
        text += `💡 Tip (${tipPercentage}%): ${currency.symbol}${calculations.tipAmount.toFixed(currency.decimals)}\n`;
        
        if (calculations.taxAmount > 0) {
            text += `📊 Tax: ${currency.symbol}${calculations.taxAmount.toFixed(currency.decimals)}\n`;
        }
        
        if (calculations.discountAmount > 0) {
            text += `🎫 Discount: -${currency.symbol}${calculations.discountAmount.toFixed(currency.decimals)}\n`;
        }
        
        text += `💰 Grand Total: ${currency.symbol}${calculations.totalAmount.toFixed(currency.decimals)}\n\n`;
        
        text += `👥 GROUP BREAKDOWN (${this.groupMembers.length} people):\n`;
        
        const totalPerPerson = calculations.totalAmount / this.groupMembers.length;
        const billPerPerson = calculations.adjustedBill / this.groupMembers.length;
        const tipPerPerson = calculations.tipAmount / this.groupMembers.length;
        
        this.groupMembers.forEach(member => {
            text += `\n${member.name}:\n`;
            text += `  • Bill share: ${currency.symbol}${billPerPerson.toFixed(currency.decimals)}\n`;
            text += `  • Tip share: ${currency.symbol}${tipPerPerson.toFixed(currency.decimals)}\n`;
            text += `  • Total: ${currency.symbol}${totalPerPerson.toFixed(currency.decimals)}\n`;
        });
        
        text += `\nCalculated with Advanced Tip Calculator - Group Edition`;
        
        return text;
    }
    
    // ===== HISTORY WITH GROUP DATA =====
    saveCalculation() {
        if (this.currentCalculation.billAmount <= 0) {
            this.showToast('Please enter a valid bill amount', 'error');
            return;
        }
        
        const calculation = this.calculate();
        const historyItem = {
            id: Date.now(),
            date: new Date(),
            currency: this.settings.currency,
            groupMembers: [...this.groupMembers], // Save group member names
            ...this.currentCalculation,
            results: calculation
        };
        
        this.history.unshift(historyItem);
        if (this.history.length > 50) {
            this.history = this.history.slice(0, 50);
        }
        
        this.saveHistory();
        this.updateHistoryDisplay();
        this.showToast('Group calculation saved to history', 'success');
    }
    
    updateHistoryDisplay() {
        const historyList = document.getElementById('historyList');
        
        if (this.history.length === 0) {
            historyList.innerHTML = `
                <div class="empty-state">
                    <i class="fas fa-clock"></i>
                    <p>No calculations saved yet</p>
                </div>
            `;
            return;
        }
        
        historyList.innerHTML = this.history.map(item => {
            const currency = this.currencies[item.currency];
            const memberNames = item.groupMembers ? item.groupMembers.map(m => m.name).join(', ') : 'Unknown';
            
            return `
                <div class="history-item animate-slide-in" onclick="tipCalculator.loadFromHistory('${item.id}')">
                    <div class="history-date">${this.formatDate(item.date)}</div>
                    <div class="history-details">
                        <div class="history-detail">
                            <div class="history-label">Bill Amount</div>
                            <div class="history-value">${currency.symbol}${item.billAmount.toFixed(currency.decimals)}</div>
                        </div>
                        <div class="history-detail">
                            <div class="history-label">Tip %</div>
                            <div class="history-value">${item.tipPercentage}%</div>
                        </div>
                        <div class="history-detail">
                            <div class="history-label">Group Size</div>
                            <div class="history-value">${item.groupMembers ? item.groupMembers.length : 1}</div>
                        </div>
                        <div class="history-detail">
                            <div class="history-label">Total</div>
                            <div class="history-value font-bold">${currency.symbol}${item.results.totalAmount.toFixed(currency.decimals)}</div>
                        </div>
                    </div>
                    <div class="history-group-members" style="margin-top: 8px; font-size: 0.75rem; color: var(--text-muted);">
                        👥 ${memberNames}
                    </div>
                </div>
            `;
        }).join('');
    }
    
    loadFromHistory(itemId) {
        const item = this.history.find(h => h.id == itemId);
        if (!item) return;
        
        // Load calculation data
        this.currentCalculation = {
            billAmount: item.billAmount,
            tipPercentage: item.tipPercentage,
            taxPercentage: item.taxPercentage || 0,
            discountAmount: item.discountAmount || 0,
            serviceRating: item.serviceRating || 4
        };
        
        // Load group members
        if (item.groupMembers && item.groupMembers.length > 0) {
            this.groupMembers = [...item.groupMembers];
            this.memberIdCounter = Math.max(...this.groupMembers.map(m => m.id));
        }
        
        // Update currency if different
        if (item.currency !== this.settings.currency) {
            this.settings.currency = item.currency;
            document.getElementById('currencySelector').value = item.currency;
            this.updateCurrencySymbols();
        }
        
        // Update UI
        this.updateUI();
        this.updateGroupMembersList();
        this.calculate();
        
        this.showToast('Group calculation loaded from history', 'success');
    }
    
    // ===== THEME AND CURRENCY =====
    toggleTheme() {
        this.settings.theme = this.settings.theme === 'light' ? 'dark' : 'light';
        this.applyTheme();
        this.saveSettings();
        
        const icon = document.querySelector('#themeToggle i');
        icon.className = this.settings.theme === 'light' ? 'fas fa-moon' : 'fas fa-sun';
        
        this.showToast(`Switched to ${this.settings.theme} mode`, 'success');
    }
    
    applyTheme() {
        document.documentElement.setAttribute('data-theme', this.settings.theme);
        const icon = document.querySelector('#themeToggle i');
        if (icon) {
            icon.className = this.settings.theme === 'light' ? 'fas fa-moon' : 'fas fa-sun';
        }
    }
    
    changeCurrency(currencyCode) {
        this.settings.currency = currencyCode;
        this.updateCurrencySymbols();
        this.calculate();
        this.saveSettings();
        this.showToast(`Currency changed to ${this.currencies[currencyCode].name}`, 'success');
    }
    
    updateCurrencySymbols() {
        const symbol = this.currencies[this.settings.currency].symbol;
        document.querySelectorAll('.currency-symbol').forEach(el => {
            el.textContent = symbol;
        });
    }
    
    formatCurrency(amount) {
        const currency = this.currencies[this.settings.currency];
        return currency.symbol + amount.toFixed(currency.decimals);
    }
    
    // ===== CALCULATION MODE SWITCHING =====
    switchCalculationMode(mode) {
        if (this.settings.calculationMode === mode) return;
        
        this.settings.calculationMode = mode;
        this.saveSettings();
        this.updateModeToggleUI();
        this.updateResultsDisplay();
        
        const modeLabel = mode === 'single' ? 'Single Person' : 'Group Split';
        this.showToast(`Switched to ${modeLabel} mode`, 'success');
    }
    
    updateModeToggleUI() {
        const { calculationMode } = this.settings;
        
        // Update mode toggle buttons
        document.querySelectorAll('.mode-toggle-btn').forEach(btn => {
            btn.classList.toggle('active', btn.dataset.mode === calculationMode);
        });
        
        // Show/hide appropriate sections
        const groupManagement = document.getElementById('groupManagement');
        const singlePersonResults = document.getElementById('singlePersonResults');
        const groupResults = document.getElementById('groupResults');
        
        if (groupManagement) {
            groupManagement.style.display = calculationMode === 'group' ? 'block' : 'none';
        }
        
        if (singlePersonResults) {
            singlePersonResults.style.display = calculationMode === 'single' ? 'block' : 'none';
        }
        
        if (groupResults) {
            groupResults.style.display = calculationMode === 'group' ? 'block' : 'none';
        }
        
        // Update results based on current mode
        this.updateResultsDisplay();
    }
    
    updateResultsDisplay() {
        const calculations = this.calculate();
        if (!calculations || this.currentCalculation.billAmount <= 0) {
            this.clearModeSpecificResults();
            return;
        }
        
        if (this.settings.calculationMode === 'single') {
            this.updateSinglePersonResultsDisplay(calculations);
        } else {
            this.updateGroupResultsDisplay(calculations);
        }
    }
    
    updateSinglePersonResultsDisplay(calculations) {
        const container = document.getElementById('singlePersonResults');
        if (!container) return;
        
        const currency = this.currencies[this.settings.currency];
        
        container.innerHTML = `
            <div class="result-card single-person-card">
                <div class="result-header">
                    <h3 class="result-title">
                        <i class="fas fa-user pulse-icon"></i>
                        Single Person Calculation
                    </h3>
                </div>
                <div class="result-details">
                    <div class="result-row primary">
                        <span class="result-label">Total Amount</span>
                        <span class="result-value">${currency.symbol}${calculations.totalAmount.toFixed(currency.decimals)}</span>
                    </div>
                    <div class="result-row">
                        <span class="result-label">Subtotal (after discount)</span>
                        <span class="result-value">${currency.symbol}${calculations.adjustedBill.toFixed(currency.decimals)}</span>
                    </div>
                    <div class="result-row">
                        <span class="result-label">Tip (${this.currentCalculation.tipPercentage}%)</span>
                        <span class="result-value">${currency.symbol}${calculations.tipAmount.toFixed(currency.decimals)}</span>
                    </div>
                    ${calculations.taxAmount > 0 ? `
                        <div class="result-row">
                            <span class="result-label">Tax (${this.currentCalculation.taxPercentage}%)</span>
                            <span class="result-value">${currency.symbol}${calculations.taxAmount.toFixed(currency.decimals)}</span>
                        </div>
                    ` : ''}
                    ${calculations.discountAmount > 0 ? `
                        <div class="result-row">
                            <span class="result-label">Discount Applied</span>
                            <span class="result-value discount">-${currency.symbol}${calculations.discountAmount.toFixed(currency.decimals)}</span>
                        </div>
                    ` : ''}
                    <div class="result-row">
                        <span class="result-label">Effective Tip Rate</span>
                        <span class="result-value">${((calculations.tipAmount / this.currentCalculation.billAmount) * 100).toFixed(1)}%</span>
                    </div>
                </div>
            </div>
        `;
    }
    
    updateGroupResultsDisplay(calculations) {
        const container = document.getElementById('groupResults');
        if (!container) return;
        
        const currency = this.currencies[this.settings.currency];
        const memberCount = this.groupMembers.length;
        const totalPerPerson = calculations.totalAmount / memberCount;
        const billPerPerson = calculations.adjustedBill / memberCount;
        const tipPerPerson = calculations.tipAmount / memberCount;
        const taxPerPerson = calculations.taxAmount / memberCount;
        
        // Group summary
        const summaryHTML = `
            <div class="group-summary-card">
                <div class="group-summary">
                    <div class="summary-item">
                        <div class="summary-label">Group Total</div>
                        <div class="summary-value">${currency.symbol}${calculations.totalAmount.toFixed(currency.decimals)}</div>
                    </div>
                    <div class="summary-item">
                        <div class="summary-label">Per Person</div>
                        <div class="summary-value highlight">${currency.symbol}${totalPerPerson.toFixed(currency.decimals)}</div>
                    </div>
                    <div class="summary-item">
                        <div class="summary-label">Group Size</div>
                        <div class="summary-value">${memberCount} ${memberCount === 1 ? 'person' : 'people'}</div>
                    </div>
                </div>
            </div>
        `;
        
        // Member breakdowns
        const memberBreakdownsHTML = this.groupMembers.map(member => `
            <div class="member-breakdown-item animate-slide-in">
                <div class="member-breakdown-header">
                    <div class="member-name">
                        <i class="fas fa-user-circle"></i>
                        ${member.name}
                    </div>
                    <div class="member-total">${currency.symbol}${totalPerPerson.toFixed(currency.decimals)}</div>
                </div>
                <div class="member-breakdown-details">
                    <div class="member-detail-item">
                        <div class="member-detail-label">Bill Share</div>
                        <div class="member-detail-value">${currency.symbol}${billPerPerson.toFixed(currency.decimals)}</div>
                    </div>
                    <div class="member-detail-item">
                        <div class="member-detail-label">Tip Share</div>
                        <div class="member-detail-value">${currency.symbol}${tipPerPerson.toFixed(currency.decimals)}</div>
                    </div>
                    ${calculations.taxAmount > 0 ? `
                        <div class="member-detail-item">
                            <div class="member-detail-label">Tax Share</div>
                            <div class="member-detail-value">${currency.symbol}${taxPerPerson.toFixed(currency.decimals)}</div>
                        </div>
                    ` : ''}
                </div>
            </div>
        `).join('');
        
        container.innerHTML = summaryHTML + '<div class="members-breakdown">' + memberBreakdownsHTML + '</div>';
    }
    
    clearModeSpecificResults() {
        const singlePersonResults = document.getElementById('singlePersonResults');
        const groupResults = document.getElementById('groupResults');
        
        if (singlePersonResults) {
            singlePersonResults.innerHTML = '<div class="no-results">Enter bill amount to see results</div>';
        }
        
        if (groupResults) {
            groupResults.innerHTML = '<div class="no-results">Enter bill amount to see group breakdown</div>';
        }
    }
    
    // ===== UTILITY METHODS =====
    resetCalculator() {
        if (confirm('Are you sure you want to reset all values including group members?')) {
            this.currentCalculation = {
                billAmount: 0,
                tipPercentage: 20,
                taxPercentage: 0,
                discountAmount: 0,
                serviceRating: 4
            };
            
            this.groupMembers = [{ id: 1, name: 'You' }];
            this.memberIdCounter = 1;
            
            this.updateUI();
            this.updateGroupMembersList();
            this.clearResults();
            this.showToast('Calculator and group reset', 'success');
        }
    }
    
    updateUI() {
        // Update input fields
        document.getElementById('billAmount').value = this.currentCalculation.billAmount || '';
        document.getElementById('tipSlider').value = this.currentCalculation.tipPercentage;
        document.getElementById('customTip').value = this.currentCalculation.tipPercentage;
        document.getElementById('taxPercentage').value = this.currentCalculation.taxPercentage || '';
        document.getElementById('discountAmount').value = this.currentCalculation.discountAmount || '';
        
        // Update tip display
        this.updateTipDisplay(this.currentCalculation.tipPercentage);
        
        // Update preset buttons
        this.updatePresetButtons(this.currentCalculation.tipPercentage);
        
        // Update service rating
        document.querySelectorAll('.rating-btn').forEach(btn => {
            btn.classList.toggle('active', parseInt(btn.dataset.rating) === this.currentCalculation.serviceRating);
        });
        
        // Update currency
        document.getElementById('currencySelector').value = this.settings.currency;
        this.updateCurrencySymbols();
        
        // Update checkboxes
        document.getElementById('tipOnTax').checked = this.settings.tipOnTax;
        document.getElementById('roundUp').checked = this.settings.roundUp;
        document.getElementById('splitEvenly').checked = this.settings.splitEvenly;
    }
    
    updateTipDisplay(percentage) {
        document.getElementById('tipDisplay').textContent = percentage + '%';
    }
    
    updatePresetButtons(percentage) {
        document.querySelectorAll('.preset-btn').forEach(btn => {
            btn.classList.toggle('active', parseInt(btn.dataset.tip) === percentage);
        });
    }
    
    validateBillAmount(amount) {
        const errorElement = document.getElementById('billAmountError');
        const inputElement = document.getElementById('billAmount');
        
        if (amount < 0) {
            errorElement.textContent = 'Bill amount cannot be negative';
            inputElement.classList.add('animate-shake');
            setTimeout(() => inputElement.classList.remove('animate-shake'), 500);
        } else if (amount > 999999) {
            errorElement.textContent = 'Bill amount too large';
        } else {
            errorElement.textContent = '';
        }
    }
    
    // ===== MODAL MANAGEMENT =====
    showModal(modalId) {
        const modal = document.getElementById(modalId);
        if (modal) {
            modal.classList.add('active');
            document.body.style.overflow = 'hidden';
        }
    }
    
    closeModal(modalId) {
        const modal = document.getElementById(modalId);
        if (modal) {
            modal.classList.remove('active');
            document.body.style.overflow = '';
        }
    }
    
    // ===== NOTIFICATION SYSTEM =====
    showToast(message, type = 'success') {
        const toast = document.getElementById('toast');
        const icon = toast.querySelector('.toast-icon');
        const messageEl = toast.querySelector('.toast-message');
        
        messageEl.textContent = message;
        toast.className = `toast ${type}`;
        
        const icons = {
            success: 'fas fa-check-circle',
            error: 'fas fa-exclamation-circle',
            warning: 'fas fa-exclamation-triangle',
            info: 'fas fa-info-circle'
        };
        icon.className = `toast-icon ${icons[type] || icons.info}`;
        
        toast.classList.add('show');
        
        setTimeout(() => {
            toast.classList.remove('show');
        }, 3000);
    }
    
    // ===== ANIMATIONS =====
    animateResults() {
        const resultItems = document.querySelectorAll('.result-item, .member-breakdown-item');
        resultItems.forEach((item, index) => {
            item.style.animationDelay = `${index * 0.1}s`;
            item.classList.add('animate-slide-in');
        });
    }
    
    showWelcomeAnimation() {
        const cards = document.querySelectorAll('.card');
        cards.forEach((card, index) => {
            card.style.animationDelay = `${index * 0.2}s`;
            card.classList.add('animate-slide-in');
        });
    }
    
    // ===== SHARING METHODS =====
    async copyToClipboard() {
        const text = document.getElementById('sharePreview').textContent;
        try {
            await navigator.clipboard.writeText(text);
            this.showToast('Copied to clipboard!', 'success');
            this.closeModal('shareModal');
        } catch (err) {
            this.showToast('Failed to copy to clipboard', 'error');
        }
    }
    
    shareViaWhatsApp() {
        const text = document.getElementById('sharePreview').textContent;
        const url = `https://wa.me/?text=${encodeURIComponent(text)}`;
        window.open(url, '_blank');
        this.closeModal('shareModal');
    }
    
    shareViaEmail() {
        const text = document.getElementById('sharePreview').textContent;
        const subject = 'Group Bill Split Results';
        const url = `mailto:?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(text)}`;
        window.location.href = url;
        this.closeModal('shareModal');
    }
    
    // ===== EXPORT FUNCTIONALITY =====
    exportHistory() {
        if (this.history.length === 0) {
            this.showToast('No history to export', 'warning');
            return;
        }
        
        const csvContent = this.generateHistoryCSV();
        this.downloadFile(csvContent, 'group-tip-calculator-history.csv', 'text/csv');
        this.showToast('History exported successfully', 'success');
    }
    
    generateHistoryCSV() {
        const headers = ['Date', 'Currency', 'Bill Amount', 'Tip %', 'Group Size', 'Group Members', 'Tax %', 'Discount', 'Tip Amount', 'Total Amount'];
        const rows = this.history.map(item => {
            const currency = this.currencies[item.currency];
            const memberNames = item.groupMembers ? item.groupMembers.map(m => m.name).join('; ') : 'Unknown';
            
            return [
                this.formatDate(item.date),
                item.currency,
                item.billAmount.toFixed(currency.decimals),
                item.tipPercentage,
                item.groupMembers ? item.groupMembers.length : 1,
                memberNames,
                item.taxPercentage || 0,
                item.discountAmount || 0,
                item.results.tipAmount.toFixed(currency.decimals),
                item.results.totalAmount.toFixed(currency.decimals)
            ];
        });
        
        const csvContent = [headers, ...rows]
            .map(row => row.map(field => `"${field}"`).join(','))
            .join('\n');
            
        return csvContent;
    }
    
    clearHistory() {
        if (this.history.length === 0) {
            this.showToast('History is already empty', 'warning');
            return;
        }
        
        if (confirm('Are you sure you want to clear all calculation history? This action cannot be undone.')) {
            this.history = [];
            this.saveHistory();
            this.updateHistoryDisplay();
            this.showToast('History cleared successfully', 'success');
        }
    }
    
    // ===== KEYBOARD SHORTCUTS =====
    handleKeyboardShortcuts(e) {
        if (e.ctrlKey || e.metaKey) {
            switch (e.key) {
                case 's':
                    e.preventDefault();
                    this.saveCalculation();
                    break;
                case 'r':
                    e.preventDefault();
                    this.resetCalculator();
                    break;
                case 'h':
                    e.preventDefault();
                    this.showModal('helpModal');
                    break;
                case 'd':
                    e.preventDefault();
                    this.toggleTheme();
                    break;
                case 'n':
                    e.preventDefault();
                    this.showAddPersonModal();
                    break;
            }
        }
        
        if (e.key === 'Escape') {
            document.querySelectorAll('.modal.active').forEach(modal => {
                this.closeModal(modal.id);
            });
        }
    }
    
    // ===== RESPONSIVE HANDLING =====
    handleResize() {
        if (window.innerWidth <= 768) {
            // Mobile-specific adjustments
        }
    }
    
    handleVisibilityChange() {
        if (document.hidden) {
            this.saveSettings();
            this.saveGroupMembers();
        } else {
            this.loadSettings();
            this.loadGroupMembers();
            this.updateUI();
            this.updateGroupMembersList();
        }
    }
    
    // ===== DATA PERSISTENCE =====
    saveSettings() {
        localStorage.setItem('enhancedTipCalculatorSettings', JSON.stringify(this.settings));
    }
    
    loadSettings() {
        const saved = localStorage.getItem('enhancedTipCalculatorSettings');
        if (saved) {
            this.settings = { ...this.settings, ...JSON.parse(saved) };
        }
    }
    
    saveGroupMembers() {
        localStorage.setItem('enhancedTipCalculatorGroup', JSON.stringify({
            members: this.groupMembers,
            idCounter: this.memberIdCounter
        }));
    }
    
    loadGroupMembers() {
        const saved = localStorage.getItem('enhancedTipCalculatorGroup');
        if (saved) {
            const data = JSON.parse(saved);
            if (data.members && data.members.length > 0) {
                this.groupMembers = data.members;
                this.memberIdCounter = data.idCounter || Math.max(...this.groupMembers.map(m => m.id));
            }
        }
    }
    
    saveHistory() {
        localStorage.setItem('enhancedTipCalculatorHistory', JSON.stringify(this.history));
    }
    
    loadHistory() {
        const saved = localStorage.getItem('enhancedTipCalculatorHistory');
        if (saved) {
            this.history = JSON.parse(saved);
            this.history.forEach(item => {
                item.date = new Date(item.date);
            });
            this.updateHistoryDisplay();
        }
    }
    
    // ===== HELPER METHODS =====
    formatDate(date) {
        return new Intl.DateTimeFormat('en-US', {
            year: 'numeric',
            month: 'short',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        }).format(date);
    }
    
    downloadFile(content, filename, contentType) {
        const blob = new Blob([content], { type: contentType });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = filename;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        URL.revokeObjectURL(url);
    }
    
    handleError(error, context) {
        console.error(`Error in ${context}:`, error);
        this.showToast(`An error occurred in ${context}`, 'error');
    }
}

// ===== INITIALIZATION =====
let tipCalculator;

document.addEventListener('DOMContentLoaded', () => {
    try {
        tipCalculator = new EnhancedTipCalculator();
        console.log('Enhanced Group Tip Calculator initialized successfully');
    } catch (error) {
        console.error('Failed to initialize tip calculator:', error);
        document.body.innerHTML = `
            <div style="padding: 2rem; text-align: center; color: #ef4444;">
                <h1>Error Loading Application</h1>
                <p>Please refresh the page and try again.</p>
                <button onclick="location.reload()" style="margin-top: 1rem; padding: 0.5rem 1rem; background: #3b82f6; color: white; border: none; border-radius: 8px; cursor: pointer;">
                    Refresh Page
                </button>
            </div>
        `;
    }
});

// ===== GLOBAL ERROR HANDLERS =====
window.addEventListener('error', (event) => {
    console.error('Global error:', event.error);
    if (tipCalculator) {
        tipCalculator.showToast('An unexpected error occurred', 'error');
    }
});

window.addEventListener('unhandledrejection', (event) => {
    console.error('Unhandled promise rejection:', event.reason);
    if (tipCalculator) {
        tipCalculator.showToast('An unexpected error occurred', 'error');
    }
});

// ===== EXPORT FOR TESTING =====
if (typeof module !== 'undefined' && module.exports) {
    module.exports = { EnhancedTipCalculator };
}
