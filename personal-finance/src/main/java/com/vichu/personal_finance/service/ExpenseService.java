package com.vichu.personal_finance.service;

import java.time.format.DateTimeFormatter;
import java.time.temporal.ChronoUnit;
import java.util.ArrayList;
import java.util.List;

import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;

import com.vichu.personal_finance.dto.ExpenseRequest;
import com.vichu.personal_finance.dto.ExpenseResponse;
import com.vichu.personal_finance.entity.Expense;
import com.vichu.personal_finance.entity.ExpenseCategory;
import com.vichu.personal_finance.entity.TransactionType;
import com.vichu.personal_finance.entity.User;
import com.vichu.personal_finance.exception.ResourceNotFoundException;
import com.vichu.personal_finance.repository.ExpenseRepository;
import com.vichu.personal_finance.repository.UserRepository;

@Service
public class ExpenseService {

    private static final DateTimeFormatter TIME_FORMATTER = DateTimeFormatter.ofPattern("HH:mm");

    private final ExpenseRepository expenseRepository;
    private final UserRepository userRepository;

    public ExpenseService(ExpenseRepository expenseRepository, UserRepository userRepository) {
        this.expenseRepository = expenseRepository;
        this.userRepository = userRepository;
    }

    private String getAuthenticatedUsername() {
        return SecurityContextHolder.getContext().getAuthentication().getName();
    }

    private void applyRequest(Expense expense, ExpenseRequest request) {
        expense.setAmount(request.getAmount());

        if (request.getDateTime() != null) {
            expense.setDate(request.getDateTime().toLocalDate());
            expense.setTransactionTime(request.getDateTime().toLocalTime().truncatedTo(ChronoUnit.MINUTES));
        } else {
            expense.setDate(request.getDate());
            expense.setTransactionTime(
                request.getTransactionTime() != null
                    ? request.getTransactionTime().truncatedTo(ChronoUnit.MINUTES)
                    : null
            );
        }

        expense.setDescription(request.getDescription());
        expense.setPaymentMethod(request.getPaymentMethod());
        expense.setType(request.getType() != null ? request.getType() : TransactionType.EXPENSE);
        expense.setCategory(request.getCategory() != null ? request.getCategory() : ExpenseCategory.OTHER);
        String trimmedNotes = request.getNotes() != null ? request.getNotes().trim() : null;
        expense.setNotes(trimmedNotes != null && !trimmedNotes.isEmpty() ? trimmedNotes : null);
    }

    private ExpenseResponse toResponse(Expense expense) {
        ExpenseResponse response = new ExpenseResponse();
        response.setId(expense.getId());
        response.setAmount(expense.getAmount());
        response.setDate(expense.getDate());
        if (expense.getTransactionTime() != null) {
            String formattedTime = expense.getTransactionTime().format(TIME_FORMATTER);
            response.setTransactionTime(formattedTime);
            if (expense.getDate() != null) {
                response.setDateTime(expense.getDate() + "T" + formattedTime);
            }
        }
        response.setDescription(expense.getDescription());
        response.setPaymentMethod(expense.getPaymentMethod());
        response.setType(expense.getType() != null ? expense.getType() : TransactionType.EXPENSE);
        response.setCategory(expense.getCategory() != null ? expense.getCategory() : ExpenseCategory.OTHER);
        response.setNotes(expense.getNotes());
        return response;
    }

    public ExpenseResponse createExpense(ExpenseRequest expenseRequest) {
        String username = getAuthenticatedUsername();
        User user = userRepository.findByUsername(username)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        Expense expense = new Expense();
        applyRequest(expense, expenseRequest);
        expense.setUser(user);

        Expense savedExpense = expenseRepository.save(expense);
        return toResponse(savedExpense);
    }

    public List<ExpenseResponse> getAllExpenses() {
        String username = getAuthenticatedUsername();
        List<Expense> expenses = expenseRepository.findByUser_Username(username);
        List<ExpenseResponse> responses = new ArrayList<>();
        for (Expense expense : expenses) {
            responses.add(toResponse(expense));
        }
        return responses;
    }

    public ExpenseResponse getExpenseById(Long id) {
        String username = getAuthenticatedUsername();
        Expense expense = expenseRepository
                .findByIdAndUser_Username(id, username)
                .orElseThrow(() -> new ResourceNotFoundException("Expense not found with id : " + id));
        return toResponse(expense);
    }

    public ExpenseResponse updateExpense(Long id, ExpenseRequest expenseRequest) {
        String username = getAuthenticatedUsername();
        Expense existing = expenseRepository
                .findByIdAndUser_Username(id, username)
                .orElseThrow(() -> new ResourceNotFoundException("Expense not found with id : " + id));

        applyRequest(existing, expenseRequest);
        Expense updatedExpense = expenseRepository.save(existing);
        return toResponse(updatedExpense);
    }

    public void deleteExpense(Long id) {
        String username = getAuthenticatedUsername();
        Expense expense = expenseRepository
                .findByIdAndUser_Username(id, username)
                .orElseThrow(() -> new ResourceNotFoundException("Expense not found with id : " + id));
        expenseRepository.delete(expense);
    }
}
