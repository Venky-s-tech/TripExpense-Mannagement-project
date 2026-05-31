package com.journeyplus.trip.controller;

import com.journeyplus.iam.entity.User;
import com.journeyplus.trip.dto.TripCreationPayload;
import com.journeyplus.trip.entity.TripRequest;
import com.journeyplus.trip.entity.TripStatus;
import com.journeyplus.trip.service.TripService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/trips")
public class TripController {

    @Autowired
    private TripService tripService;

    @PostMapping
    @PreAuthorize("hasRole('EMPLOYEE')")
    public ResponseEntity<TripRequest> createTripRequest(
            @RequestBody TripCreationPayload payload,
            @AuthenticationPrincipal User employee) {
        
        payload.getTripRequest().setEmployee(employee);
        TripRequest trip = tripService.createTripRequest(
                payload.getTripRequest(),
                payload.getLegs(),
                payload.getVisas()
        );
        return ResponseEntity.ok(trip);
    }

    @PostMapping("/{id}/submit")
    @PreAuthorize("hasRole('EMPLOYEE')")
    public ResponseEntity<TripRequest> submitTripRequest(@PathVariable Long id) {
        return ResponseEntity.ok(tripService.submitTripRequest(id));
    }

    @PostMapping("/{id}/approve")
    @PreAuthorize("hasRole('APPROVING_MANAGER')")
    public ResponseEntity<TripRequest> approveTripRequest(
            @PathVariable Long id,
            @RequestParam(required = false) String comments,
            @AuthenticationPrincipal User manager) {
        return ResponseEntity.ok(tripService.approveOrRejectTripRequest(id, TripStatus.APPROVED, comments, manager));
    }

    @PostMapping("/{id}/reject")
    @PreAuthorize("hasRole('APPROVING_MANAGER')")
    public ResponseEntity<TripRequest> rejectTripRequest(
            @PathVariable Long id,
            @RequestParam(required = false) String comments,
            @AuthenticationPrincipal User manager) {
        return ResponseEntity.ok(tripService.approveOrRejectTripRequest(id, TripStatus.REJECTED, comments, manager));
    }

    @PostMapping("/{id}/complete")
    @PreAuthorize("hasAnyRole('EMPLOYEE', 'TRAVEL_DESK_COORDINATOR')")
    public ResponseEntity<TripRequest> completeTripRequest(@PathVariable Long id) {
        return ResponseEntity.ok(tripService.completeOrCancelTripRequest(id, TripStatus.COMPLETED));
    }

    @PostMapping("/{id}/cancel")
    @PreAuthorize("hasAnyRole('EMPLOYEE', 'TRAVEL_DESK_COORDINATOR')")
    public ResponseEntity<TripRequest> cancelTripRequest(@PathVariable Long id) {
        return ResponseEntity.ok(tripService.completeOrCancelTripRequest(id, TripStatus.CANCELLED));
    }

    @GetMapping("/my-trips")
    @PreAuthorize("hasRole('EMPLOYEE')")
    public ResponseEntity<List<TripRequest>> getMyTrips(@AuthenticationPrincipal User employee) {
        return ResponseEntity.ok(tripService.getTripsByEmployee(employee.getId()));
    }

    @GetMapping("/pending-approvals")
    @PreAuthorize("hasRole('APPROVING_MANAGER')")
    public ResponseEntity<List<TripRequest>> getPendingApprovals(@AuthenticationPrincipal User manager) {
        return ResponseEntity.ok(tripService.getTripsForManager(manager.getId()));
    }

    @GetMapping("/{id}")
    public ResponseEntity<TripRequest> getTripRequest(@PathVariable Long id) {
        return ResponseEntity.ok(tripService.getTripRequest(id));
    }
}
